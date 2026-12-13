"""
Comprehensive Demo Data Seeder for Dlane Coffee (Main Branch).
Populates realistic, branch-isolated data across every page in the system:
- Business & Branch settings (currency, exchange rate, tax, service charge)
- Kitchen Stations (Espresso Bar, Bakery, Warm Kitchen)
- Dining Areas & 18 Tables with QR tokens
- 5 Categories, 20 Menu Items, Item Variants, and Modifier Groups
- 6 Staff Members assigned to Dlane Coffee
- 45 Completed Historical Orders + Payments (last 14 days + today) for Dashboard Analytics
- 4 Live Active Table Sessions & Orders (Pending, Confirmed, Preparing, Ready) for POS & KDS
- 3 Active Service Requests for Service Hub
- 12 Operational Audit Logs

Usage:
    cd backend && uv run python -m scripts.seed_dlane_coffee
"""

import asyncio
from datetime import datetime, timedelta, timezone
from decimal import Decimal
import random
import secrets
from uuid import UUID, uuid4

from sqlalchemy import delete, select

from app.core.security import hash_password
from app.db.session import AsyncSessionFactory
from app.models.audit_log import AuditLog
from app.models.branch import Branch
from app.models.branch_menu import BranchCategoryAssignment
from app.models.business import Business
from app.models.category import Category
from app.models.dining_area import DiningArea
from app.models.enums import (
    CourseStage,
    MembershipStatus,
    OrderItemStatus,
    OrderSource,
    OrderStatus,
    OrderType,
    PaymentMethod,
    PaymentStatus,
    ServiceRequestStatus,
    ServiceRequestType,
    StaffRole,
    StationType,
    TableSessionStatus,
    TableStatus,
    UserStatus,
)
from app.models.item_variant import ItemVariant
from app.models.kitchen_station import KitchenStation
from app.models.menu_item import MenuItem
from app.models.modifier import MenuItemModifierGroup, ModifierGroup, ModifierOption
from app.models.order import Order, OrderItem
from app.models.organization import Organization
from app.models.organization_membership import OrganizationMembership
from app.models.payment import Payment
from app.models.restaurant_table import RestaurantTable
from app.models.service_request import ServiceRequest
from app.models.table_session import TableSession
from app.models.user import User


async def find_dlane_coffee(session):
    """Locate the Dlane Coffee branch, its parent business, and organization."""
    branch = (
        await session.execute(
            select(Branch).where(Branch.name_en.ilike("%Dlane Coffee%")).limit(1)
        )
    ).scalar_one_or_none()
    if not branch:
        raise RuntimeError("Dlane Coffee branch not found in database.")

    biz = (
        await session.execute(select(Business).where(Business.id == branch.business_id))
    ).scalar_one()
    org = (
        await session.execute(
            select(Organization).where(Organization.id == branch.organization_id)
        )
    ).scalar_one()
    owner_membership = (
        await session.execute(
            select(OrganizationMembership)
            .where(
                OrganizationMembership.organization_id == org.id,
                OrganizationMembership.is_owner.is_(True),
            )
            .limit(1)
        )
    ).scalar_one_or_none()
    owner_user_id = owner_membership.user_id if owner_membership else None
    return org, biz, branch, owner_user_id


async def seed():
    random.seed(42)
    now = datetime.now(timezone.utc)

    async with AsyncSessionFactory() as session:
        org, biz, branch, owner_user_id = await find_dlane_coffee(session)
        org_id: UUID = org.id
        biz_id: UUID = biz.id
        branch_id: UUID = branch.id

        print(f"Seeding Dlane Coffee | org={org_id} | biz={biz_id} | branch={branch_id}")

        # 1. Update Business & Branch Settings
        biz.name_en = "Dlane Coffee"
        biz.name_km = "Dlane Coffee"
        biz.business_type = "cafe"
        if not biz.logo_url:
            biz.logo_url = "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&auto=format&fit=crop&q=80"
        biz.phone = branch.phone or "098 765 432"
        biz.email = "hello@dlanecoffee.com"
        biz.base_currency = "USD"
        biz.exchange_rate = Decimal("4100.00")
        biz.tax_percentage = Decimal("10.00")
        biz.is_tax_inclusive = True
        biz.service_charge_percentage = Decimal("0.00")
        biz.is_service_charge_inclusive = False

        branch.base_currency = "USD"
        branch.exchange_rate = Decimal("4100.00")
        branch.tax_percentage = Decimal("10.00")
        branch.is_tax_inclusive = True
        branch.service_charge_percentage = Decimal("0.00")
        branch.is_service_charge_inclusive = False
        branch.operating_hours = {"opening_time": "07:00", "closing_time": "21:00"}

        # 2. Clean only Dlane Coffee branch-scoped records so other branches stay untouched
        branch_order_ids = select(Order.id).where(Order.branch_id == branch_id)
        await session.execute(delete(Payment).where(Payment.branch_id == branch_id))
        await session.execute(delete(ServiceRequest).where(ServiceRequest.branch_id == branch_id))
        await session.execute(delete(OrderItem).where(OrderItem.order_id.in_(branch_order_ids)))
        await session.execute(delete(Order).where(Order.branch_id == branch_id))
        await session.execute(delete(TableSession).where(TableSession.branch_id == branch_id))
        await session.execute(delete(RestaurantTable).where(RestaurantTable.branch_id == branch_id))
        await session.execute(delete(DiningArea).where(DiningArea.branch_id == branch_id))
        await session.execute(delete(KitchenStation).where(KitchenStation.branch_id == branch_id))

        branch_item_ids = select(MenuItem.id).where(
            MenuItem.business_id == biz_id, MenuItem.branch_id == branch_id
        )
        await session.execute(
            delete(MenuItemModifierGroup).where(MenuItemModifierGroup.menu_item_id.in_(branch_item_ids))
        )
        await session.execute(delete(ItemVariant).where(ItemVariant.menu_item_id.in_(branch_item_ids)))
        await session.execute(
            delete(BranchCategoryAssignment).where(BranchCategoryAssignment.branch_id == branch_id)
        )
        await session.execute(
            delete(MenuItem).where(MenuItem.business_id == biz_id, MenuItem.branch_id == branch_id)
        )
        await session.execute(
            delete(Category).where(Category.business_id == biz_id, Category.branch_id == branch_id)
        )

        # 3. Kitchen Stations
        bar_station = KitchenStation(
            id=uuid4(),
            organization_id=org_id,
            business_id=biz_id,
            branch_id=branch_id,
            name_en="Espresso & Cold Bar",
            name_km="បារកាហ្វេ និងភេសជ្ជៈ",
            code="BAR",
            station_type=StationType.PREP_STATION,
            color_hex="#059669",
            is_active=True,
        )
        bakery_station = KitchenStation(
            id=uuid4(),
            organization_id=org_id,
            business_id=biz_id,
            branch_id=branch_id,
            name_en="Pastry & Bakery",
            name_km="ផ្នែកនំប៉័ង និងនំខេក",
            code="BAKERY",
            station_type=StationType.PREP_STATION,
            color_hex="#D97706",
            is_active=True,
        )
        kitchen_station = KitchenStation(
            id=uuid4(),
            organization_id=org_id,
            business_id=biz_id,
            branch_id=branch_id,
            name_en="Warm Kitchen",
            name_km="ផ្ទះបាយក្តៅ",
            code="KITCHEN",
            station_type=StationType.PREP_STATION,
            color_hex="#DC2626",
            is_active=True,
        )
        session.add_all([bar_station, bakery_station, kitchen_station])
        await session.flush()

        # 4. Dining Areas & 18 Tables
        areas_spec = [
            ("Main Cafe Lounge", "សាលកាហ្វេធំ", "C-", 8, 4, 1),
            ("Garden Terrace", "ទីធ្លាសួនច្បារ", "G-", 6, 4, 2),
            ("VIP Study Room", "បន្ទប់ VIP និងប្រជុំ", "V-", 4, 6, 3),
        ]
        tables: list[RestaurantTable] = []
        for idx_a, (a_en, a_km, prefix, count, cap, order_idx) in enumerate(areas_spec):
            area = DiningArea(
                id=uuid4(),
                organization_id=org_id,
                business_id=biz_id,
                branch_id=branch_id,
                name_en=a_en,
                name_km=a_km,
                display_order=order_idx,
                is_active=True,
            )
            session.add(area)
            await session.flush()

            for t_num in range(1, count + 1):
                status = TableStatus.AVAILABLE
                if idx_a == 0 and t_num in (1, 2, 4):
                    status = TableStatus.OCCUPIED
                elif idx_a == 1 and t_num == 1:
                    status = TableStatus.OCCUPIED
                elif idx_a == 2 and t_num == 2:
                    status = TableStatus.RESERVED

                tbl = RestaurantTable(
                    id=uuid4(),
                    organization_id=org_id,
                    business_id=biz_id,
                    branch_id=branch_id,
                    dining_area_id=area.id,
                    table_number=f"{prefix}{t_num:02d}",
                    min_capacity=1,
                    max_capacity=cap,
                    status=status,
                    qr_code_token=f"dlane-{prefix.lower().rstrip('-')}-{t_num:02d}-{secrets.token_hex(4)}",
                    is_active=True,
                )
                session.add(tbl)
                tables.append(tbl)
        await session.flush()

        # 5. Categories (Branch-local to Dlane Coffee)
        categories_spec = [
            ("Espresso & Coffee", "កាហ្វេអេសប្រេសូ", 1),
            ("Matcha & Tea", "តែបៃតង និងតែ", 2),
            ("Smoothies & Frappe", "ស្មូទី និងភេសជ្ជៈក្រឡុក", 3),
            ("Bakery & Pastries", "នំប៉័ង និងនំខេក", 4),
            ("All-Day Brunch", "អាហារសម្រន់ និងប្រាន់ច", 5),
        ]
        cat_map: dict[str, Category] = {}
        for c_en, c_km, disp in categories_spec:
            cat = Category(
                id=uuid4(),
                organization_id=org_id,
                business_id=biz_id,
                branch_id=branch_id,
                name_en=c_en,
                name_km=c_km,
                display_order=disp,
                is_active=True,
            )
            session.add(cat)
            await session.flush()
            cat_map[c_en] = cat

            session.add(
                BranchCategoryAssignment(
                    id=uuid4(),
                    organization_id=org_id,
                    business_id=biz_id,
                    branch_id=branch_id,
                    category_id=cat.id,
                    display_order=disp,
                    is_active=True,
                )
            )

        # 6. Modifier Groups (Reuse or create for business)
        existing_groups = {
            g.name_en: g
            for g in (
                await session.execute(
                    select(ModifierGroup).where(ModifierGroup.business_id == biz_id)
                )
            )
            .scalars()
            .all()
        }

        async def ensure_mod_group(name_en, name_km, min_sel, max_sel, opts):
            if name_en in existing_groups:
                return existing_groups[name_en]
            grp = ModifierGroup(
                id=uuid4(),
                organization_id=org_id,
                business_id=biz_id,
                name_en=name_en,
                name_km=name_km,
                min_selections=min_sel,
                max_selections=max_sel,
                is_active=True,
            )
            session.add(grp)
            await session.flush()
            for o_idx, (o_en, o_km, o_price) in enumerate(opts, start=1):
                session.add(
                    ModifierOption(
                        id=uuid4(),
                        organization_id=org_id,
                        business_id=biz_id,
                        group_id=grp.id,
                        name_en=o_en,
                        name_km=o_km,
                        price=Decimal(str(o_price)),
                        display_order=o_idx,
                        is_active=True,
                    )
                )
            await session.flush()
            existing_groups[name_en] = grp
            return grp

        ice_group = await ensure_mod_group(
            "Ice Level",
            "កម្រិតទឹកកក",
            0,
            1,
            [
                ("Normal Ice (100%)", "ទឹកកកធម្មតា (100%)", 0.00),
                ("Less Ice (50%)", "ទឹកកកតិច (50%)", 0.00),
                ("No Ice", "គ្មានទឹកកក", 0.00),
            ],
        )
        sweet_group = await ensure_mod_group(
            "Sweetness",
            "កម្រិតផ្អែម",
            0,
            1,
            [
                ("Normal Sweet (100%)", "ផ្អែមធម្មតា (100%)", 0.00),
                ("Less Sweet (50%)", "ផ្អែមតិច (50%)", 0.00),
                ("Sugar Free (0%)", "គ្មានស្ករ (0%)", 0.00),
            ],
        )
        addon_group = await ensure_mod_group(
            "Coffee Add-ons",
            "បន្ថែមជម្រើស",
            0,
            3,
            [
                ("Extra Espresso Shot", "បន្ថែមកាហ្វេ ១ សុត", 0.75),
                ("Oat Milk Upgrade", "ប្តូរទឹកដោះគោ Oat", 0.80),
                ("Whipped Cream", "ក្រែមទឹកដោះគោ", 0.50),
            ],
        )

        # 7. 20 Menu Items with Variants & Modifiers
        items_spec = [
            # Espresso & Coffee
            ("Iced Signature Latte", "ឡាតេទឹកកកពិសេស", "Espresso & Coffee", 3.50, bar_station, True, "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=500&auto=format&fit=crop&q=80", True),
            ("Iced Americano", "អាមេរិកាណូទឹកកក", "Espresso & Coffee", 2.75, bar_station, False, "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&auto=format&fit=crop&q=80", True),
            ("Caramel Macchiato", "ការ៉ាមែល ម៉ាគីយ៉ាតូ", "Espresso & Coffee", 3.90, bar_station, True, "https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=500&auto=format&fit=crop&q=80", True),
            ("Palm Sugar Iced Coffee", "កាហ្វេទឹកកកស្ករត្នោត", "Espresso & Coffee", 3.25, bar_station, True, "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=500&auto=format&fit=crop&q=80", True),
            ("Hot Cappuccino", "កាពូឈីណូក្តៅ", "Espresso & Coffee", 3.25, bar_station, False, "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=500&auto=format&fit=crop&q=80", True),
            ("Dirty Espresso", "ឌើរធី អេសប្រេសូ", "Espresso & Coffee", 3.75, bar_station, True, "https://images.unsplash.com/photo-1579888944880-d98341245702?w=500&auto=format&fit=crop&q=80", True),
            # Matcha & Tea
            ("Ceremonial Matcha Latte", "ម៉ាត់ឆាឡាតេជប៉ុន", "Matcha & Tea", 4.25, bar_station, True, "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=500&auto=format&fit=crop&q=80", True),
            ("Dirty Matcha Espresso", "ម៉ាត់ឆា អេសប្រេសូ", "Matcha & Tea", 4.50, bar_station, False, "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=500&auto=format&fit=crop&q=80", True),
            ("Thai Milk Tea", "តែទឹកដោះគោថៃ", "Matcha & Tea", 2.80, bar_station, False, "https://images.unsplash.com/photo-1558857563-b371033873b8?w=500&auto=format&fit=crop&q=80", True),
            ("Peach Iced Tea", "តែផ្លែប៉េសទឹកកក", "Matcha & Tea", 2.95, bar_station, False, "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=500&auto=format&fit=crop&q=80", True),
            # Smoothies & Frappe
            ("Chocolate Mocha Frappe", "ម៉ូកាក្រឡុកសូកូឡា", "Smoothies & Frappe", 4.20, bar_station, False, "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500&auto=format&fit=crop&q=80", True),
            ("Strawberry Yogurt Smoothie", "ស្មូទីស្ត្រប៊ឺរីយ៉ាអួ", "Smoothies & Frappe", 3.80, bar_station, False, "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=500&auto=format&fit=crop&q=80", True),
            ("Mango Passion Frappe", "ស្មូទីស្វាយផាសិន", "Smoothies & Frappe", 3.75, bar_station, False, "https://images.unsplash.com/photo-1546173159-315724a31696?w=500&auto=format&fit=crop&q=80", True),
            # Bakery & Pastries
            ("Butter Croissant", "នំខ្រូសង់ប៊ឺរសុទ្ធ", "Bakery & Pastries", 2.75, bakery_station, True, "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500&auto=format&fit=crop&q=80", False),
            ("Almond Chocolate Croissant", "នំខ្រូសង់អាល់ម៉ុនសូកូឡា", "Bakery & Pastries", 3.40, bakery_station, False, "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=80", False),
            ("Basque Burnt Cheesecake", "ឈីសខេកដុត", "Bakery & Pastries", 4.50, bakery_station, True, "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=500&auto=format&fit=crop&q=80", False),
            ("Matcha Tiramisu", "ទីរ៉ាមីស៊ូម៉ាត់ឆា", "Bakery & Pastries", 4.75, bakery_station, False, "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=500&auto=format&fit=crop&q=80", False),
            # All-Day Brunch
            ("Avocado Toast & Poached Egg", "នំប៉័ងប័រ និងពងមាន់", "All-Day Brunch", 5.90, kitchen_station, True, "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=500&auto=format&fit=crop&q=80", False),
            ("Crispy Chicken Waffle", "វ៉ាហ្វលសាច់មាន់បំពង", "All-Day Brunch", 6.50, kitchen_station, False, "https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=500&auto=format&fit=crop&q=80", False),
            ("Truffle Mushroom Pasta", "ផាស្តាផ្សិតត្រាហ្វល", "All-Day Brunch", 7.25, kitchen_station, False, "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=500&auto=format&fit=crop&q=80", False),
        ]

        menu_items: list[MenuItem] = []
        for idx_i, (n_en, n_km, cat_key, price, station, featured, img, is_drink) in enumerate(items_spec, start=1):
            item = MenuItem(
                id=uuid4(),
                organization_id=org_id,
                business_id=biz_id,
                branch_id=branch_id,
                category_id=cat_map[cat_key].id,
                kitchen_station_id=station.id,
                name_en=n_en,
                name_km=n_km,
                description_en=f"Freshly prepared {n_en.lower()} crafted at Dlane Coffee.",
                description_km=f"{n_km} រសជាតិឆ្ងាញ់ពិសេសប្រចាំ Dlane Coffee។",
                base_price=Decimal(f"{price:.2f}"),
                image_url=img,
                is_featured=featured,
                is_active=True,
                display_order=idx_i,
            )
            session.add(item)
            await session.flush()
            menu_items.append(item)

            if is_drink:
                session.add_all([
                    ItemVariant(
                        id=uuid4(),
                        organization_id=org_id,
                        business_id=biz_id,
                        menu_item_id=item.id,
                        name_en="Regular",
                        name_km="ទំហំធម្មតា",
                        price_adjustment=Decimal("0.00"),
                        display_order=1,
                        is_default=True,
                        is_active=True,
                    ),
                    ItemVariant(
                        id=uuid4(),
                        organization_id=org_id,
                        business_id=biz_id,
                        menu_item_id=item.id,
                        name_en="Large",
                        name_km="ទំហំធំ",
                        price_adjustment=Decimal("0.75"),
                        display_order=2,
                        is_default=False,
                        is_active=True,
                    ),
                ])
                for mg_idx, mg in enumerate([ice_group, sweet_group, addon_group], start=1):
                    session.add(
                        MenuItemModifierGroup(
                            id=uuid4(),
                            organization_id=org_id,
                            business_id=biz_id,
                            menu_item_id=item.id,
                            modifier_group_id=mg.id,
                            display_order=mg_idx,
                        )
                    )

        # 8. Staff Members for Dlane Coffee (idempotent by email)
        staff_spec = [
            ("Sokha Chan", "sokha.manager@dlanecoffee.com", "012 310 101", StaffRole.MANAGER, "Branch Manager", "1111"),
            ("Dara Meas", "dara.cashier@dlanecoffee.com", "012 310 102", StaffRole.CASHIER, "Head Cashier", "1234"),
            ("Nita Keo", "nita.cashier@dlanecoffee.com", "012 310 103", StaffRole.CASHIER, "POS Cashier", "2222"),
            ("Vannak Lim", "vannak.waiter@dlanecoffee.com", "012 310 104", StaffRole.WAITER, "Floor Server", None),
            ("Sreyneang Pov", "sreyneang.waiter@dlanecoffee.com", "012 310 105", StaffRole.WAITER, "Floor Server", None),
            ("Rithy Noun", "rithy.barista@dlanecoffee.com", "012 310 106", StaffRole.KITCHEN, "Lead Barista", None),
        ]
        default_pw_hash = hash_password("DlaneStaff123!")
        staff_user_ids: list[UUID] = []
        if owner_user_id:
            staff_user_ids.append(owner_user_id)

        for full_name, email, phone, role, job_title, pin in staff_spec:
            existing_user = (
                await session.execute(select(User).where(User.email == email))
            ).scalar_one_or_none()
            if existing_user is None:
                u = User(
                    id=uuid4(),
                    email=email,
                    phone=phone,
                    full_name=full_name,
                    password_hash=default_pw_hash,
                    status=UserStatus.ACTIVE,
                )
                session.add(u)
                await session.flush()
            else:
                u = existing_user

            staff_user_ids.append(u.id)
            existing_mem = (
                await session.execute(
                    select(OrganizationMembership).where(
                        OrganizationMembership.organization_id == org_id,
                        OrganizationMembership.user_id == u.id,
                    )
                )
            ).scalar_one_or_none()
            if existing_mem is None:
                session.add(
                    OrganizationMembership(
                        id=uuid4(),
                        organization_id=org_id,
                        user_id=u.id,
                        role=role,
                        branch_id=branch_id,
                        is_owner=False,
                        job_title=job_title,
                        pos_pin=pin,
                        status=MembershipStatus.ACTIVE,
                    )
                )

        # 9. Historical Completed Orders & Payments (last 14 days + today)
        payment_methods = [PaymentMethod.KHQR, PaymentMethod.CASH, PaymentMethod.CARD]
        order_seq = 1001
        for day_offset in range(13, -1, -1):
            orders_in_day = 5 if day_offset == 0 else random.randint(2, 4)
            for slot in range(orders_in_day):
                order_seq += 1
                placed_at = now - timedelta(days=day_offset, hours=random.randint(1, 10), minutes=random.randint(0, 55))
                tbl = random.choice(tables)
                sess_id = uuid4()
                tbl_session = TableSession(
                    id=sess_id,
                    organization_id=org_id,
                    business_id=biz_id,
                    branch_id=branch_id,
                    table_id=tbl.id,
                    session_code=f"DL-{secrets.token_hex(3).upper()}",
                    session_token=secrets.token_urlsafe(12),
                    guest_count=random.randint(1, 4),
                    status=TableSessionStatus.COMPLETED,
                    opened_at=placed_at,
                    closed_at=placed_at + timedelta(minutes=35),
                    created_at=placed_at,
                    updated_at=placed_at + timedelta(minutes=35),
                )
                session.add(tbl_session)
                await session.flush()

                chosen_items = random.sample(menu_items, k=random.randint(2, 4))
                subtotal = Decimal("0.00")
                for ci in chosen_items:
                    qty = random.randint(1, 3)
                    subtotal += ci.base_price * qty

                total_khr = int((subtotal * Decimal("4100")).quantize(Decimal("1")))
                order_id = uuid4()
                accepted_at = placed_at + timedelta(seconds=random.randint(20, 75))
                prep_started_at = accepted_at + timedelta(seconds=random.randint(15, 60))
                ready_at = prep_started_at + timedelta(minutes=random.randint(3, 8))
                served_at = ready_at + timedelta(seconds=random.randint(40, 140))

                ord_obj = Order(
                    id=order_id,
                    organization_id=org_id,
                    business_id=biz_id,
                    branch_id=branch_id,
                    table_id=tbl.id,
                    table_session_id=sess_id,
                    order_number=f"DL-{order_seq}",
                    order_type=OrderType.DINE_IN,
                    order_source=random.choice([OrderSource.GUEST_QR, OrderSource.STAFF_POS]),
                    round_number=1,
                    status=OrderStatus.SERVED,
                    subtotal_usd=subtotal,
                    subtotal_khr=Decimal(str(total_khr)),
                    tax_rate_percent=Decimal("10.00"),
                    tax_amount_usd=Decimal("0.00"),
                    service_charge_percent=Decimal("0.00"),
                    service_charge_amount_usd=Decimal("0.00"),
                    total_amount_usd=subtotal,
                    total_amount_khr=Decimal(str(total_khr)),
                    placed_by_user_id=random.choice(staff_user_ids) if staff_user_ids else None,
                    created_at=placed_at,
                    updated_at=served_at,
                )
                session.add(ord_obj)
                await session.flush()

                for ci in chosen_items:
                    qty = random.randint(1, 2)
                    line_total = ci.base_price * qty
                    session.add(
                        OrderItem(
                            id=uuid4(),
                            order_id=order_id,
                            menu_item_id=ci.id,
                            kitchen_station_id=ci.kitchen_station_id,
                            item_name_en=ci.name_en,
                            item_name_km=ci.name_km,
                            quantity=qty,
                            base_unit_price=ci.base_price,
                            unit_price=ci.base_price,
                            subtotal_price=line_total,
                            course_stage=CourseStage.DRINKS,
                            status=OrderItemStatus.SERVED,
                            fired_at=accepted_at,
                            cooking_started_at=prep_started_at,
                            ready_at=ready_at,
                            served_at=served_at,
                            created_at=placed_at,
                            updated_at=served_at,
                        )
                    )

                pm = random.choices(payment_methods, weights=[50, 35, 15], k=1)[0]
                session.add(
                    Payment(
                        id=uuid4(),
                        organization_id=org_id,
                        business_id=biz_id,
                        branch_id=branch_id,
                        table_session_id=sess_id,
                        order_id=order_id,
                        payment_number=f"PAY-{placed_at.strftime('%Y%m%d')}-{order_seq}",
                        payment_method=pm,
                        payment_status=PaymentStatus.COMPLETED,
                        bill_subtotal_usd=subtotal,
                        discount_usd=Decimal("0.00"),
                        service_charge_usd=Decimal("0.00"),
                        tax_usd=Decimal("0.00"),
                        grand_total_usd=subtotal,
                        exchange_rate=Decimal("4100.00"),
                        grand_total_khr=total_khr,
                        amount_tendered_usd=subtotal,
                        amount_tendered_khr=0,
                        total_tendered_usd=subtotal,
                        change_usd=Decimal("0.00"),
                        change_khr=0,
                        settled_at=served_at,
                        created_at=served_at,
                        updated_at=served_at,
                    )
                )

        # 10. Live Active Table Sessions & Orders (POS + KDS + Kitchen SLA attention)
        occupied_tables = [t for t in tables if t.status == TableStatus.OCCUPIED]
        live_specs = [
            (OrderStatus.PENDING, OrderItemStatus.PENDING, 4, [menu_items[0], menu_items[13]]),
            (OrderStatus.PREPARING, OrderItemStatus.PREPARING, 16, [menu_items[2], menu_items[6], menu_items[17]]),
            (OrderStatus.PREPARING, OrderItemStatus.PREPARING, 12, [menu_items[3], menu_items[15]]),
            (OrderStatus.READY_TO_SERVE, OrderItemStatus.READY_TO_SERVE, 7, [menu_items[1], menu_items[14]]),
        ]
        live_sessions: list[TableSession] = []
        for idx_l, (o_status, oi_status, mins_ago, chosen) in enumerate(live_specs):
            tbl = occupied_tables[idx_l % len(occupied_tables)]
            created_ts = now - timedelta(minutes=mins_ago)
            sess_id = uuid4()
            ts = TableSession(
                id=sess_id,
                organization_id=org_id,
                business_id=biz_id,
                branch_id=branch_id,
                table_id=tbl.id,
                session_code=f"DL-{secrets.token_hex(3).upper()}",
                session_token=secrets.token_urlsafe(12),
                guest_count=2 + (idx_l % 3),
                status=TableSessionStatus.ACTIVE,
                opened_at=created_ts,
                created_at=created_ts,
                updated_at=created_ts,
            )
            session.add(ts)
            await session.flush()
            live_sessions.append(ts)

            order_seq += 1
            sub = sum((m.base_price for m in chosen), Decimal("0.00"))
            khr = int((sub * Decimal("4100")).quantize(Decimal("1")))
            oid = uuid4()
            session.add(
                Order(
                    id=oid,
                    organization_id=org_id,
                    business_id=biz_id,
                    branch_id=branch_id,
                    table_id=tbl.id,
                    table_session_id=sess_id,
                    order_number=f"DL-{order_seq}",
                    order_type=OrderType.DINE_IN,
                    order_source=OrderSource.GUEST_QR,
                    round_number=1,
                    status=o_status,
                    subtotal_usd=sub,
                    subtotal_khr=Decimal(str(khr)),
                    tax_rate_percent=Decimal("10.00"),
                    tax_amount_usd=Decimal("0.00"),
                    service_charge_percent=Decimal("0.00"),
                    service_charge_amount_usd=Decimal("0.00"),
                    total_amount_usd=sub,
                    total_amount_khr=Decimal(str(khr)),
                    placed_by_user_id=staff_user_ids[0] if staff_user_ids else None,
                    created_at=created_ts,
                    updated_at=created_ts,
                )
            )
            await session.flush()
            for m in chosen:
                session.add(
                    OrderItem(
                        id=uuid4(),
                        order_id=oid,
                        menu_item_id=m.id,
                        kitchen_station_id=m.kitchen_station_id,
                        item_name_en=m.name_en,
                        item_name_km=m.name_km,
                        quantity=1,
                        base_unit_price=m.base_price,
                        unit_price=m.base_price,
                        subtotal_price=m.base_price,
                        course_stage=CourseStage.DRINKS,
                        status=oi_status,
                        fired_at=created_ts + timedelta(seconds=30) if o_status != OrderStatus.PENDING else None,
                        cooking_started_at=created_ts + timedelta(minutes=1) if o_status in (OrderStatus.PREPARING, OrderStatus.READY_TO_SERVE) else None,
                        ready_at=created_ts + timedelta(minutes=5) if o_status == OrderStatus.READY_TO_SERVE else None,
                        created_at=created_ts,
                        updated_at=created_ts,
                    )
                )

        # 11. Active Service Requests (Service Hub)
        sr_specs = [
            (ServiceRequestType.CALL_STAFF, "Need extra napkins and straw please", 3),
            (ServiceRequestType.WATER, "2 glasses of iced water", 6),
            (ServiceRequestType.BILL, "Ready to pay by KHQR", 2),
        ]
        for idx_sr, (sr_type, note, mins_ago) in enumerate(sr_specs):
            ts = live_sessions[idx_sr % len(live_sessions)]
            session.add(
                ServiceRequest(
                    id=uuid4(),
                    organization_id=org_id,
                    business_id=biz_id,
                    branch_id=branch_id,
                    table_id=ts.table_id,
                    table_session_id=ts.id,
                    request_type=sr_type,
                    status=ServiceRequestStatus.OPEN,
                    note=note,
                    created_at=now - timedelta(minutes=mins_ago),
                    updated_at=now - timedelta(minutes=mins_ago),
                )
            )

        # 12. Operational Audit Logs
        audit_entries = [
            ("BRANCH_UPDATED", "branch", str(branch_id), {"branch_name": "Dlane Coffee", "exchange_rate": "4100"}),
            ("MENU_ITEM_CREATED", "menu_item", str(menu_items[0].id), {"item": "Iced Signature Latte", "price": "$3.50"}),
            ("MENU_ITEM_CREATED", "menu_item", str(menu_items[6].id), {"item": "Ceremonial Matcha Latte", "price": "$4.25"}),
            ("TABLE_BATCH_CREATED", "restaurant_table", str(branch_id), {"count": 18, "areas": 3}),
            ("STAFF_ASSIGNED", "member", str(branch_id), {"role": "cashier", "name": "Dara Meas"}),
            ("STAFF_ASSIGNED", "member", str(branch_id), {"role": "manager", "name": "Sokha Chan"}),
            ("ORDER_PAYMENT_COMPLETED", "order", str(branch_id), {"method": "khqr", "amount_usd": "12.40"}),
            ("KITCHEN_STATION_CREATED", "kitchen_station", str(bar_station.id), {"code": "BAR"}),
        ]
        for idx_al, (act, res_type, res_id, details) in enumerate(audit_entries):
            session.add(
                AuditLog(
                    id=uuid4(),
                    organization_id=org_id,
                    user_id=owner_user_id,
                    action=act,
                    resource_type=res_type,
                    resource_id=res_id,
                    ip_address="127.0.0.1",
                    details=details,
                    created_at=now - timedelta(hours=idx_al * 3),
                    updated_at=now - timedelta(hours=idx_al * 3),
                )
            )

        await session.commit()
        print(
            f"Completed Dlane Coffee seed: 3 stations, 3 areas, {len(tables)} tables, "
            f"{len(cat_map)} categories, {len(menu_items)} menu items, "
            f"{len(staff_spec)} staff members, 14 days of orders/payments, "
            f"{len(live_specs)} live orders, {len(sr_specs)} service requests, and {len(audit_entries)} audit logs."
        )


if __name__ == "__main__":
    asyncio.run(seed())
