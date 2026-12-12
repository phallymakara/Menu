from typing import Any, cast
from uuid import UUID

import structlog
from sqlalchemy import delete, select
from sqlalchemy.engine import CursorResult
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.exceptions import TenantNotFoundError
from app.core.tenant import TenantContext
from app.models.branch import Branch
from app.models.branch_menu import BranchCategoryAssignment, BranchItemOverride
from app.models.business import Business
from app.models.category import Category
from app.models.menu_item import MenuItem
from app.models.modifier import MenuItemModifierGroup, ModifierGroup
from app.schemas.branch_menu import (
    BranchCategoryAssignmentRequest,
    BranchCategoryMenuResponse,
    BranchItemOverrideCreate,
    BranchItemOverrideResponse,
    BranchMenuCatalogResponse,
    BranchMenuItemDisplayResponse,
    BulkBranchItemOverrideRequest,
)
from app.schemas.catalog_sync import (
    BranchLocalItemCreate,
    BranchPriceDetail,
    CatalogComparisonItem,
    CatalogComparisonResponse,
    CatalogSyncResult,
    MasterCatalogSyncRequest,
    ResetBranchOverridesRequest,
)
from app.schemas.item_variant import ItemVariantResponse
from app.schemas.modifier import ModifierGroupDetailResponse, ModifierOptionResponse
from app.services.audit_service import record_audit_log

logger = structlog.get_logger("app.services.branch_menu_service")


async def _verify_branch_access(
    session: AsyncSession,
    tenant: TenantContext,
    business_id: UUID,
    branch_id: UUID,
) -> Branch:
    """Helper to verify branch exists and belongs to active tenant."""
    result = await session.execute(
        select(Branch).where(
            Branch.id == branch_id,
            Branch.business_id == business_id,
            Branch.organization_id == tenant.organization_id,
        )
    )
    branch = result.scalar_one_or_none()
    if branch is None:
        raise TenantNotFoundError("Branch not found.")
    return branch


async def _verify_menu_item_access(
    session: AsyncSession,
    tenant: TenantContext,
    business_id: UUID,
    item_id: UUID,
) -> MenuItem:
    """Helper to verify menu item exists in business catalog."""
    result = await session.execute(
        select(MenuItem).where(
            MenuItem.id == item_id,
            MenuItem.business_id == business_id,
            MenuItem.organization_id == tenant.organization_id,
        )
    )
    item = result.scalar_one_or_none()
    if item is None:
        raise TenantNotFoundError("Menu item not found in this business catalog.")
    return item


async def set_branch_item_override(
    session: AsyncSession,
    tenant: TenantContext,
    business_id: UUID,
    branch_id: UUID,
    item_id: UUID,
    payload: BranchItemOverrideCreate,
) -> BranchItemOverrideResponse:
    """
    Sets or updates a branch-specific price and stock override for a menu item.
    """
    await _verify_branch_access(session, tenant, business_id, branch_id)
    await _verify_menu_item_access(session, tenant, business_id, item_id)

    result = await session.execute(
        select(BranchItemOverride).where(
            BranchItemOverride.branch_id == branch_id,
            BranchItemOverride.menu_item_id == item_id,
            BranchItemOverride.business_id == business_id,
            BranchItemOverride.organization_id == tenant.organization_id,
        )
    )
    override = result.scalar_one_or_none()

    if override is None:
        override = BranchItemOverride(
            organization_id=tenant.organization_id,
            business_id=business_id,
            branch_id=branch_id,
            menu_item_id=item_id,
            price_override=payload.price_override,
            availability_status=str(payload.availability_status),
            is_featured_override=payload.is_featured_override,
        )
        session.add(override)
    else:
        override.price_override = payload.price_override
        override.availability_status = str(payload.availability_status)
        override.is_featured_override = payload.is_featured_override

    await session.commit()
    await session.refresh(override)

    await record_audit_log(
        session=session,
        action="BRANCH_ITEM_OVERRIDE_SET",
        organization_id=tenant.organization_id,
        user_id=tenant.user_id,
        resource_type="branch_item_override",
        resource_id=str(override.id),
        details={
            "branch_id": str(branch_id),
            "menu_item_id": str(item_id),
            "availability_status": override.availability_status,
            "price_override": str(override.price_override)
            if override.price_override
            else None,
        },
    )
    await session.commit()

    logger.info(
        "Branch item override saved",
        branch_id=str(branch_id),
        item_id=str(item_id),
        status=override.availability_status,
    )
    return BranchItemOverrideResponse.model_validate(override)


async def bulk_set_branch_item_overrides(
    session: AsyncSession,
    tenant: TenantContext,
    business_id: UUID,
    branch_id: UUID,
    payload: BulkBranchItemOverrideRequest,
) -> list[BranchItemOverrideResponse]:
    """
    Bulk saves multiple item overrides for quick stock toggles.
    """
    await _verify_branch_access(session, tenant, business_id, branch_id)

    responses: list[BranchItemOverrideResponse] = []
    for item_in in payload.overrides:
        resp = await set_branch_item_override(
            session=session,
            tenant=tenant,
            business_id=business_id,
            branch_id=branch_id,
            item_id=item_in.menu_item_id,
            payload=item_in,
        )
        responses.append(resp)

    return responses


async def delete_branch_item_override(
    session: AsyncSession,
    tenant: TenantContext,
    business_id: UUID,
    branch_id: UUID,
    item_id: UUID,
) -> None:
    """
    Deletes branch item override, restoring master catalog defaults.
    """
    await _verify_branch_access(session, tenant, business_id, branch_id)

    result = await session.execute(
        select(BranchItemOverride).where(
            BranchItemOverride.branch_id == branch_id,
            BranchItemOverride.menu_item_id == item_id,
            BranchItemOverride.business_id == business_id,
            BranchItemOverride.organization_id == tenant.organization_id,
        )
    )
    override = result.scalar_one_or_none()
    if override:
        await session.delete(override)
        await session.commit()

        await record_audit_log(
            session=session,
            action="BRANCH_ITEM_OVERRIDE_DELETED",
            organization_id=tenant.organization_id,
            user_id=tenant.user_id,
            resource_type="branch_item_override",
            resource_id=str(override.id),
            details={"branch_id": str(branch_id), "menu_item_id": str(item_id)},
        )
        await session.commit()

    logger.info(
        "Branch item override reset to master",
        branch_id=str(branch_id),
        item_id=str(item_id),
    )


async def assign_categories_to_branch(
    session: AsyncSession,
    tenant: TenantContext,
    business_id: UUID,
    branch_id: UUID,
    payload: BranchCategoryAssignmentRequest,
) -> list[UUID]:
    """
    Selectively publishes categories to a branch.
    """
    await _verify_branch_access(session, tenant, business_id, branch_id)

    # Delete existing category assignments
    await session.execute(
        delete(BranchCategoryAssignment).where(
            BranchCategoryAssignment.branch_id == branch_id,
            BranchCategoryAssignment.business_id == business_id,
            BranchCategoryAssignment.organization_id == tenant.organization_id,
        )
    )

    for order, cat_id in enumerate(payload.category_ids):
        # Verify category exists in business
        cat_result = await session.execute(
            select(Category).where(
                Category.id == cat_id,
                Category.business_id == business_id,
                Category.organization_id == tenant.organization_id,
            )
        )
        if cat_result.scalar_one_or_none() is None:
            raise TenantNotFoundError(f"Category '{cat_id}' not found.")

        assignment = BranchCategoryAssignment(
            organization_id=tenant.organization_id,
            business_id=business_id,
            branch_id=branch_id,
            category_id=cat_id,
            display_order=order,
        )
        session.add(assignment)

    await session.commit()

    await record_audit_log(
        session=session,
        action="BRANCH_CATEGORIES_ASSIGNED",
        organization_id=tenant.organization_id,
        user_id=tenant.user_id,
        resource_type="branch",
        resource_id=str(branch_id),
        details={"category_count": len(payload.category_ids)},
    )
    await session.commit()

    logger.info(
        "Branch categories assigned",
        branch_id=str(branch_id),
        count=len(payload.category_ids),
    )
    return payload.category_ids


async def get_branch_published_menu(
    session: AsyncSession,
    tenant: TenantContext,
    business_id: UUID,
    branch_id: UUID,
    include_hidden: bool = False,
) -> BranchMenuCatalogResponse:
    """
    Resolves the live published menu catalog for a branch (for POS & QR Digital Menu).
    Merges master items with branch-specific price & stock overrides.
    """
    branch = await _verify_branch_access(session, tenant, business_id, branch_id)

    # Fetch business fallback financial settings if branch doesn't override them
    biz_result = await session.execute(
        select(Business).where(
            Business.id == business_id,
            Business.organization_id == tenant.organization_id,
        )
    )
    business = biz_result.scalar_one()

    # 1. Fetch all branch item overrides
    overrides_result = await session.execute(
        select(BranchItemOverride).where(
            BranchItemOverride.branch_id == branch_id,
            BranchItemOverride.business_id == business_id,
            BranchItemOverride.organization_id == tenant.organization_id,
        )
    )
    overrides = {o.menu_item_id: o for o in overrides_result.scalars().all()}

    # 2. Determine active categories scoped to this branch (isolated by default)
    cat_assign_result = await session.execute(
        select(BranchCategoryAssignment)
        .where(
            BranchCategoryAssignment.branch_id == branch_id,
            BranchCategoryAssignment.business_id == business_id,
            BranchCategoryAssignment.organization_id == tenant.organization_id,
            BranchCategoryAssignment.is_active.is_(True),
        )
        .order_by(BranchCategoryAssignment.display_order.asc())
    )
    assigned_records = cat_assign_result.scalars().all()

    from sqlalchemy import or_

    if assigned_records:
        cat_ids = [r.category_id for r in assigned_records]
        cat_result = await session.execute(
            select(Category)
            .where(
                Category.business_id == business_id,
                Category.organization_id == tenant.organization_id,
                Category.is_active.is_(True),
                or_(Category.id.in_(cat_ids), Category.branch_id == branch_id),
            )
            .order_by(Category.display_order.asc())
        )
        categories = cat_result.scalars().all()
    else:
        # Strict branch isolation: only branch-local categories or categories containing
        # branch-local items or overridden master items
        override_item_ids = list(overrides.keys())
        item_scope_filter = (
            or_(MenuItem.branch_id == branch_id, MenuItem.id.in_(override_item_ids))
            if override_item_ids
            else (MenuItem.branch_id == branch_id)
        )
        scoped_cat_result = await session.execute(
            select(MenuItem.category_id)
            .where(
                item_scope_filter,
                MenuItem.business_id == business_id,
                MenuItem.organization_id == tenant.organization_id,
                MenuItem.is_active.is_(True),
                MenuItem.category_id.is_not(None),
            )
            .distinct()
        )
        scoped_cat_ids = [cid for cid in scoped_cat_result.scalars().all() if cid is not None]

        cat_filter = (
            or_(Category.branch_id == branch_id, Category.id.in_(scoped_cat_ids))
            if scoped_cat_ids
            else (Category.branch_id == branch_id)
        )
        cat_result = await session.execute(
            select(Category)
            .where(
                Category.business_id == business_id,
                Category.organization_id == tenant.organization_id,
                Category.is_active.is_(True),
                cat_filter,
            )
            .order_by(Category.display_order.asc())
        )
        categories = cat_result.scalars().all()

    # 3. Fetch all active menu items (Central Master + Local Branch Items)
    cat_ids_list = [c.id for c in categories]
    items_result = await session.execute(
        select(MenuItem)
        .options(
            selectinload(MenuItem.variants),
            selectinload(MenuItem.modifier_group_links)
            .selectinload(MenuItemModifierGroup.group)
            .selectinload(ModifierGroup.options),
        )
        .where(
            MenuItem.category_id.in_(cat_ids_list),
            MenuItem.business_id == business_id,
            MenuItem.organization_id == tenant.organization_id,
            MenuItem.is_active.is_(True),
            or_(MenuItem.branch_id.is_(None), MenuItem.branch_id == branch_id),
        )
        .order_by(MenuItem.display_order.asc(), MenuItem.name_en.asc())
    )
    all_items = items_result.scalars().all()

    # Group items by category_id
    items_by_cat: dict[UUID, list[MenuItem]] = {}
    for item in all_items:
        if item.category_id is None:
            continue
        items_by_cat.setdefault(item.category_id, []).append(item)

    total_published_items = 0
    category_responses: list[BranchCategoryMenuResponse] = []

    for cat in categories:
        cat_items = items_by_cat.get(cat.id, [])
        resolved_items: list[BranchMenuItemDisplayResponse] = []

        for item in cat_items:
            override = overrides.get(item.id)

            # Master items only appear in a branch if the owner explicitly overrode them to this branch
            if item.branch_id is None and override is None:
                continue

            availability = override.availability_status if override else "AVAILABLE"

            # Filter out hidden items if requested
            if not include_hidden and availability == "HIDDEN":
                continue

            effective_price = (
                override.price_override
                if (override and override.price_override is not None)
                else item.base_price
            )
            is_featured = (
                override.is_featured_override
                if (override and override.is_featured_override is not None)
                else item.is_featured
            )

            # Resolved modifier groups
            mod_groups: list[ModifierGroupDetailResponse] = []
            for link in item.modifier_group_links:
                if link.group and link.group.is_active:
                    mod_groups.append(
                        ModifierGroupDetailResponse(
                            id=link.group.id,
                            organization_id=link.group.organization_id,
                            business_id=link.group.business_id,
                            name_en=link.group.name_en,
                            name_km=link.group.name_km,
                            description_en=link.group.description_en,
                            description_km=link.group.description_km,
                            min_selections=link.group.min_selections,
                            max_selections=link.group.max_selections,
                            display_order=link.group.display_order,
                            is_active=link.group.is_active,
                            created_at=link.group.created_at,
                            updated_at=link.group.updated_at,
                            options=[
                                ModifierOptionResponse.model_validate(opt)
                                for opt in link.group.options
                                if opt.is_active
                            ],
                        )
                    )

            # Resolved variants
            var_list = [
                ItemVariantResponse.model_validate(v)
                for v in item.variants
                if v.is_active
            ]

            resolved_item = BranchMenuItemDisplayResponse(
                id=item.id,
                category_id=item.category_id,
                sku=item.sku,
                name_en=item.name_en,
                name_km=item.name_km,
                description_en=item.description_en,
                description_km=item.description_km,
                master_price=item.base_price,
                price_override=override.price_override if override else None,
                effective_price=effective_price,
                currency=branch.base_currency or item.currency,
                image_url=item.image_url,
                gallery_images=item.gallery_images or [],
                prep_time_minutes=item.prep_time_minutes,
                kitchen_station=item.kitchen_station,
                is_vegetarian=item.is_vegetarian,
                is_vegan=item.is_vegan,
                is_halal=item.is_halal,
                is_gluten_free=item.is_gluten_free,
                contains_nuts=item.contains_nuts,
                contains_dairy=item.contains_dairy,
                spice_level=item.spice_level,
                is_featured=is_featured,
                is_popular=item.is_popular,
                is_new=item.is_new,
                display_order=item.display_order,
                availability_status=availability,
                is_available=(availability == "AVAILABLE"),
                is_local_item=(item.branch_id is not None),
                branch_id=item.branch_id,
                variants=var_list,
                modifier_groups=mod_groups,
            )
            resolved_items.append(resolved_item)
            total_published_items += 1

        # Branch isolation:
        # A master category (branch_id is None) only appears in this branch if:
        # 1) It has items configured for this branch (local items or overrides), OR
        # 2) It is explicitly assigned to this branch via BranchCategoryAssignment
        # A branch local category (branch_id == branch_id) always appears in this branch.
        is_branch_local_cat = cat.branch_id == branch_id
        is_explicitly_assigned = cat.id in [r.category_id for r in assigned_records]
        has_branch_items = any(
            (item.branch_id == branch_id or item.id in overrides) for item in cat_items
        )
        if (
            not is_branch_local_cat
            and not is_explicitly_assigned
            and not has_branch_items
        ):
            continue

        category_responses.append(
            BranchCategoryMenuResponse(
                id=cat.id,
                name_en=cat.name_en,
                name_km=cat.name_km,
                description_en=cat.description_en,
                description_km=cat.description_km,
                icon=cat.icon,
                image_url=cat.image_url,
                display_order=cat.display_order,
                items=resolved_items,
            )
        )

    return BranchMenuCatalogResponse(
        branch_id=branch.id,
        branch_name_en=branch.name_en,
        branch_name_km=branch.name_km,
        currency=branch.base_currency or business.base_currency,
        exchange_rate=branch.exchange_rate or business.exchange_rate,
        tax_percentage=branch.tax_percentage
        if branch.tax_percentage is not None
        else business.tax_percentage,
        is_tax_inclusive=branch.is_tax_inclusive
        if branch.is_tax_inclusive is not None
        else business.is_tax_inclusive,
        service_charge_percentage=branch.service_charge_percentage
        if branch.service_charge_percentage is not None
        else business.service_charge_percentage,
        is_service_charge_inclusive=branch.is_service_charge_inclusive
        if branch.is_service_charge_inclusive is not None
        else business.is_service_charge_inclusive,
        categories=category_responses,
        total_items=total_published_items,
    )


# ---------------------------------------------------------------------------
# Branch-Specific Local Menu Item / Add-on Management
# ---------------------------------------------------------------------------


async def create_branch_local_item(
    session: AsyncSession,
    tenant: TenantContext,
    business_id: UUID,
    branch_id: UUID,
    payload: BranchLocalItemCreate,
) -> MenuItem:
    """
    Creates a new local-only menu item or add-on bound specifically to this branch.
    """
    await _verify_branch_access(session, tenant, business_id, branch_id)

    if payload.category_id:
        cat_res = await session.execute(
            select(Category).where(
                Category.id == payload.category_id,
                Category.business_id == business_id,
                Category.organization_id == tenant.organization_id,
            )
        )
        if cat_res.scalar_one_or_none() is None:
            raise TenantNotFoundError("Category not found.")

    item = MenuItem(
        organization_id=tenant.organization_id,
        business_id=business_id,
        branch_id=branch_id,
        category_id=payload.category_id,
        sku=payload.sku,
        name_en=payload.name_en,
        name_km=payload.name_km,
        description_en=payload.description_en,
        description_km=payload.description_km,
        base_price=payload.base_price,
        currency=payload.currency,
        image_url=payload.image_url,
        prep_time_minutes=payload.prep_time_minutes or 15,
        is_active=payload.is_active,
        display_order=payload.display_order,
    )
    session.add(item)
    await session.commit()
    await session.refresh(item)

    await record_audit_log(
        session=session,
        action="BRANCH_LOCAL_ITEM_CREATED",
        organization_id=tenant.organization_id,
        user_id=tenant.user_id,
        resource_type="menu_item",
        resource_id=str(item.id),
        details={"branch_id": str(branch_id), "name_en": item.name_en},
    )
    await session.commit()

    loaded_res = await session.execute(
        select(MenuItem)
        .options(
            selectinload(MenuItem.variants),
            selectinload(MenuItem.modifier_group_links).selectinload(
                MenuItemModifierGroup.group
            ),
        )
        .where(MenuItem.id == item.id)
    )
    return loaded_res.scalar_one()


async def promote_local_item_to_master(
    session: AsyncSession,
    tenant: TenantContext,
    business_id: UUID,
    branch_id: UUID,
    item_id: UUID,
) -> MenuItem:
    """
    Promotes a local branch item/add-on into a Central Master Brand Item
    (branch_id=None), making it available across all branches in the network.
    """
    await _verify_branch_access(session, tenant, business_id, branch_id)

    res = await session.execute(
        select(MenuItem).where(
            MenuItem.id == item_id,
            MenuItem.branch_id == branch_id,
            MenuItem.business_id == business_id,
            MenuItem.organization_id == tenant.organization_id,
        )
    )
    item = res.scalar_one_or_none()
    if item is None:
        raise TenantNotFoundError("Branch local item not found.")

    item.branch_id = None
    await session.commit()

    await record_audit_log(
        session=session,
        action="ITEM_PROMOTED_TO_MASTER",
        organization_id=tenant.organization_id,
        user_id=tenant.user_id,
        resource_type="menu_item",
        resource_id=str(item.id),
        details={"origin_branch_id": str(branch_id), "name_en": item.name_en},
    )
    await session.commit()

    loaded_res = await session.execute(
        select(MenuItem)
        .options(
            selectinload(MenuItem.variants),
            selectinload(MenuItem.modifier_group_links).selectinload(
                MenuItemModifierGroup.group
            ),
        )
        .where(MenuItem.id == item.id)
    )
    return loaded_res.scalar_one()


async def reset_branch_overrides_to_master(
    session: AsyncSession,
    tenant: TenantContext,
    business_id: UUID,
    branch_id: UUID,
    payload: ResetBranchOverridesRequest,
) -> int:
    """
    Resets branch price and availability overrides back to HQ Master Catalog defaults.
    """
    await _verify_branch_access(session, tenant, business_id, branch_id)

    stmt = delete(BranchItemOverride).where(
        BranchItemOverride.branch_id == branch_id,
        BranchItemOverride.business_id == business_id,
        BranchItemOverride.organization_id == tenant.organization_id,
    )

    if payload.category_id:
        items_res = await session.execute(
            select(MenuItem.id).where(
                MenuItem.category_id == payload.category_id,
                MenuItem.business_id == business_id,
                MenuItem.organization_id == tenant.organization_id,
            )
        )
        item_ids = items_res.scalars().all()
        stmt = stmt.where(BranchItemOverride.menu_item_id.in_(item_ids))

    result = cast(CursorResult[Any], await session.execute(stmt))
    reset_count = result.rowcount
    await session.commit()

    await record_audit_log(
        session=session,
        action="BRANCH_OVERRIDES_RESET_TO_MASTER",
        organization_id=tenant.organization_id,
        user_id=tenant.user_id,
        resource_type="branch",
        resource_id=str(branch_id),
        details={
            "reset_count": reset_count,
            "category_id": (str(payload.category_id) if payload.category_id else None),
        },
    )
    await session.commit()

    return reset_count


# ---------------------------------------------------------------------------
# Central Master Catalog Synchronization & Comparison Matrix
# ---------------------------------------------------------------------------


async def sync_master_catalog_to_branches(
    session: AsyncSession,
    tenant: TenantContext,
    business_id: UUID,
    payload: MasterCatalogSyncRequest,
) -> CatalogSyncResult:
    """
    HQ pushes master catalog updates across all or selected target branches.
    """
    from app.models.branch import Branch

    branch_query = select(Branch).where(
        Branch.business_id == business_id,
        Branch.organization_id == tenant.organization_id,
        Branch.is_active.is_(True),
    )
    if payload.target_branch_ids:
        branch_query = branch_query.where(Branch.id.in_(payload.target_branch_ids))

    branch_res = await session.execute(branch_query)
    branches = branch_res.scalars().all()

    items_res = await session.execute(
        select(MenuItem).where(
            MenuItem.business_id == business_id,
            MenuItem.organization_id == tenant.organization_id,
            MenuItem.branch_id.is_(None),  # Master items only
            MenuItem.is_active.is_(True),
        )
    )
    master_items = items_res.scalars().all()

    overrides_reset = 0
    overrides_preserved = 0

    if not payload.preserve_custom_prices:
        # Reset all price overrides in target branches
        target_ids = [b.id for b in branches]
        del_stmt = delete(BranchItemOverride).where(
            BranchItemOverride.branch_id.in_(target_ids),
            BranchItemOverride.business_id == business_id,
            BranchItemOverride.organization_id == tenant.organization_id,
        )
        del_res = cast(CursorResult[Any], await session.execute(del_stmt))
        overrides_reset = del_res.rowcount
        await session.commit()
    else:
        # Count existing overrides preserved
        target_ids = [b.id for b in branches]
        ov_res = await session.execute(
            select(BranchItemOverride).where(
                BranchItemOverride.branch_id.in_(target_ids),
                BranchItemOverride.business_id == business_id,
                BranchItemOverride.organization_id == tenant.organization_id,
            )
        )
        overrides_preserved = len(ov_res.scalars().all())

    await record_audit_log(
        session=session,
        action="MASTER_CATALOG_SYNCED",
        organization_id=tenant.organization_id,
        user_id=tenant.user_id,
        resource_type="business",
        resource_id=str(business_id),
        details={
            "branches_count": len(branches),
            "items_count": len(master_items),
            "preserve_custom_prices": payload.preserve_custom_prices,
        },
    )
    await session.commit()

    return CatalogSyncResult(
        branches_affected_count=len(branches),
        items_synced_count=len(master_items),
        overrides_preserved_count=overrides_preserved,
        overrides_reset_count=overrides_reset,
        message=f"Master catalog synced successfully across {len(branches)} branches.",
    )


async def get_catalog_comparison_matrix(
    session: AsyncSession,
    tenant: TenantContext,
    business_id: UUID,
) -> CatalogComparisonResponse:
    """
    HQ endpoint generating a comparative matrix of prices and stock availability
    across all branches in the network, including local branch add-ons.
    """
    from app.models.branch import Branch

    branch_res = await session.execute(
        select(Branch)
        .where(
            Branch.business_id == business_id,
            Branch.organization_id == tenant.organization_id,
            Branch.is_active.is_(True),
        )
        .order_by(Branch.name_en.asc())
    )
    branches = branch_res.scalars().all()

    items_res = await session.execute(
        select(MenuItem)
        .options(selectinload(MenuItem.category))
        .where(
            MenuItem.business_id == business_id,
            MenuItem.organization_id == tenant.organization_id,
            MenuItem.is_active.is_(True),
        )
        .order_by(MenuItem.name_en.asc())
    )
    all_items = items_res.scalars().all()

    overrides_res = await session.execute(
        select(BranchItemOverride).where(
            BranchItemOverride.business_id == business_id,
            BranchItemOverride.organization_id == tenant.organization_id,
        )
    )
    overrides_map: dict[tuple[UUID, UUID], BranchItemOverride] = {
        (o.branch_id, o.menu_item_id): o for o in overrides_res.scalars().all()
    }

    comparison_items: list[CatalogComparisonItem] = []
    total_master = 0
    total_local = 0

    for item in all_items:
        is_global = item.branch_id is None
        if is_global:
            total_master += 1
        else:
            total_local += 1

        branch_details: list[BranchPriceDetail] = []
        for branch in branches:
            # Skip if item is branch-local and belongs to a different branch
            if not is_global and item.branch_id != branch.id:
                continue

            override = overrides_map.get((branch.id, item.id))
            price_override = override.price_override if override is not None else None
            has_price_override = price_override is not None
            effective_price = (
                price_override if price_override is not None else item.base_price
            )
            is_available = (
                override.availability_status == "AVAILABLE" if override else True
            )

            branch_details.append(
                BranchPriceDetail(
                    branch_id=branch.id,
                    branch_name=branch.name_en,
                    effective_price_usd=effective_price,
                    master_price_usd=item.base_price,
                    has_price_override=has_price_override,
                    is_available=is_available,
                    is_local_item=(not is_global),
                )
            )

        comparison_items.append(
            CatalogComparisonItem(
                item_id=item.id,
                item_name_en=item.name_en,
                item_name_km=item.name_km,
                category_name=item.category.name_en if item.category else None,
                master_base_price_usd=item.base_price if is_global else None,
                is_global_master=is_global,
                origin_branch_id=item.branch_id,
                branches=branch_details,
            )
        )

    return CatalogComparisonResponse(
        total_master_items=total_master,
        total_local_items=total_local,
        items=comparison_items,
    )
