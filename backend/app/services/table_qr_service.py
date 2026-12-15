from __future__ import annotations

import base64
import io
import zipfile
from pathlib import Path
from uuid import UUID

import httpx
import qrcode
import qrcode.constants
import qrcode.image.svg
import structlog
from PIL import Image, ImageDraw, ImageFont
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.config import settings
from app.core.exceptions import TenantNotFoundError
from app.core.tenant import TenantContext
from app.models.branch import Branch
from app.models.business import Business
from app.models.restaurant_table import RestaurantTable, generate_qr_token
from app.schemas.restaurant_table import (
    TableBatchQRExportResponse,
    TablePublicVerifyResponse,
    TableQRDetailResponse,
)
from app.services.audit_service import record_audit_log

logger = structlog.get_logger("app.services.table_qr_service")


def _load_logo_image(logo_url: str | None) -> Image.Image | None:
    """Loads a store logo from data URI, local uploads path, or HTTP(S) URL."""
    if not logo_url:
        return None
    try:
        if logo_url.startswith("data:image/") and ";base64," in logo_url:
            _, b64_data = logo_url.split(";base64,", 1)
            raw = base64.b64decode(b64_data)
            return Image.open(io.BytesIO(raw)).convert("RGBA")

        if logo_url.startswith("http://") or logo_url.startswith("https://"):
            resp = httpx.get(logo_url, timeout=3.0, follow_redirects=True)
            if resp.status_code == 200:
                return Image.open(io.BytesIO(resp.content)).convert("RGBA")
            return None

        local_path = Path(logo_url.lstrip("/"))
        if local_path.is_file():
            return Image.open(local_path).convert("RGBA")
    except Exception as exc:  # pragma: no cover - best-effort logo loading
        logger.warning("Failed to load store logo for QR", error=str(exc))
    return None


def _make_circular_avatar(img: Image.Image, size: int) -> Image.Image:
    """Resizes and crops an image into a clean circular RGBA avatar."""
    w, h = img.size
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    cropped = img.crop((left, top, left + side, top + side)).resize(
        (size, size), Image.Resampling.LANCZOS
    )
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
    out = Image.new("RGBA", (size, size), (255, 255, 255, 0))
    out.paste(cropped, (0, 0), mask)
    return out


async def get_business_qr_branding(
    session: AsyncSession,
    business_id: UUID,
) -> tuple[str | None, str | None]:
    """Returns (store_name, store_logo_url) for QR card rendering."""
    res = await session.execute(
        select(Business.name_en, Business.logo_url).where(Business.id == business_id)
    )
    row = res.first()
    if not row:
        return None, None
    return row[0], row[1]


def generate_qr_image_bytes(
    data: str,
    format: str = "png",
    box_size: int = 10,
    border: int = 4,
    *,
    styled: bool = False,
    store_name: str | None = None,
    store_logo_url: str | None = None,
    table_label: str | None = None,
) -> tuple[bytes, str]:
    """
    Renders QR code image in PNG or SVG format.
    When styled=True for PNG, frames the QR inside a branded card with a border
    and the store logo at the top.
    Returns (image_bytes, mime_type).
    """
    if format.lower() == "svg":
        factory = qrcode.image.svg.SvgImage
        qr = qrcode.QRCode(
            image_factory=factory,
            box_size=box_size,
            border=border,
            error_correction=qrcode.constants.ERROR_CORRECT_M,
        )
        qr.add_data(data)
        qr.make(fit=True)
        img = qr.make_image()
        buf = io.BytesIO()
        img.save(buf)
        return buf.getvalue(), "image/svg+xml"

    qr = qrcode.QRCode(
        box_size=box_size,
        border=2 if styled else border,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
    )
    qr.add_data(data)
    qr.make(fit=True)
    qr_img = qr.make_image(fill_color="black", back_color="white").convert("RGBA")

    if not styled:
        buf = io.BytesIO()
        qr_img.save(buf, format="PNG")
        return buf.getvalue(), "image/png"

    qr_w, qr_h = qr_img.size
    logo_img = _load_logo_image(store_logo_url)
    logo_size = 80 if logo_img else 0

    try:
        title_font = ImageFont.load_default(size=22)
        table_font = ImageFont.load_default(size=24)
        sub_font = ImageFont.load_default(size=18)
    except TypeError:  # pragma: no cover - Pillow <10 fallback
        title_font = ImageFont.load_default()
        table_font = ImageFont.load_default()
        sub_font = ImageFont.load_default()

    outer_pad = 24
    inner_pad = 28
    card_w = max(qr_w + inner_pad * 2, 340)

    # Logo straddles the top border at its vertical middle
    top_logo_overhang = (logo_size // 2) if logo_img else 0
    card_top = outer_pad + top_logo_overhang

    header_h = 0
    if logo_img:
        header_h += (logo_size // 2) + 14
    if store_name:
        header_h += 32
    if header_h > 0:
        header_h += 10

    footer_h = 62 if table_label else 36
    card_h = (inner_pad if not logo_img else 18) + header_h + qr_h + 18 + footer_h + inner_pad
    canvas_w = card_w + outer_pad * 2
    canvas_h = card_top + card_h + outer_pad

    canvas = Image.new("RGBA", (canvas_w, canvas_h), (255, 255, 255, 255))
    draw = ImageDraw.Draw(canvas)

    emerald = (5, 150, 105, 255)
    card_x0 = outer_pad
    card_y0 = card_top
    card_x1 = canvas_w - outer_pad
    card_y1 = canvas_h - outer_pad

    # Outer branded border around the QR card (starts at the vertical middle of the store logo)
    draw.rounded_rectangle(
        (card_x0, card_y0, card_x1, card_y1),
        radius=28,
        fill=(255, 255, 255, 255),
        outline=emerald,
        width=4,
    )

    center_x = canvas_w // 2

    # Break the top border near the logo into dashes and leave a clean gap behind the logo
    if logo_img:
        logo_r = logo_size // 2
        gap_half = logo_r + 10
        dash_zone = 38
        # Clear solid top border across the dash zone + logo gap
        draw.rectangle(
            (center_x - gap_half - dash_zone, card_y0 - 4, center_x + gap_half + dash_zone, card_y0 + 4),
            fill=(255, 255, 255, 255),
        )
        # Draw short dashes approaching the logo on both sides
        dash_len = 8
        dash_gap = 6
        x = center_x - gap_half - dash_zone + 4
        while x + dash_len <= center_x - gap_half:
            draw.line([(x, card_y0), (x + dash_len, card_y0)], fill=emerald, width=4)
            x += dash_len + dash_gap

        x = center_x + gap_half + 4
        while x + dash_len <= center_x + gap_half + dash_zone - 2:
            draw.line([(x, card_y0), (x + dash_len, card_y0)], fill=emerald, width=4)
            x += dash_len + dash_gap

        # Paste circular store logo centered on the top border line
        avatar = _make_circular_avatar(logo_img, logo_size)
        ring_pad = 4
        logo_top = card_y0 - logo_r
        draw.ellipse(
            (
                center_x - logo_r - ring_pad,
                logo_top - ring_pad,
                center_x + logo_r + ring_pad,
                logo_top + logo_size + ring_pad,
            ),
            fill=(255, 255, 255, 255),
            outline=(16, 185, 129, 255),
            width=3,
        )
        canvas.paste(avatar, (center_x - logo_r, logo_top), avatar)
        cursor_y = card_y0 + logo_r + 16
    else:
        cursor_y = card_y0 + inner_pad

    # Store Name
    if store_name:
        display_store = store_name[:28] + ("..." if len(store_name) > 28 else "")
        draw.text(
            (center_x, cursor_y + 12),
            display_store,
            fill=(24, 24, 27, 255),
            font=title_font,
            anchor="mm",
        )
        cursor_y += 34

    if header_h > 0:
        cursor_y += 8

    # Paste QR code directly (no border outside the QR itself)
    qr_x0 = center_x - qr_w // 2
    canvas.paste(qr_img, (qr_x0, cursor_y), qr_img)
    cursor_y += qr_h + 20

    # Bottom Table Label + Larger Scan to Order
    if table_label:
        draw.text(
            (center_x, cursor_y + 10),
            table_label,
            fill=(24, 24, 27, 255),
            font=table_font,
            anchor="mm",
        )
        cursor_y += 32

    draw.text(
        (center_x, cursor_y + 10),
        "SCAN TO ORDER",
        fill=emerald,
        font=sub_font,
        anchor="mm",
    )

    buf = io.BytesIO()
    canvas.convert("RGB").save(buf, format="PNG")
    return buf.getvalue(), "image/png"


def generate_qr_base64(data: str, box_size: int = 10) -> str:
    """
    Returns Base64 encoded PNG data URI.
    """
    png_bytes, _ = generate_qr_image_bytes(data, format="png", box_size=box_size)
    b64 = base64.b64encode(png_bytes).decode("ascii")
    return f"data:image/png;base64,{b64}"


def build_ordering_url(
    branch_id: UUID,
    table_id: UUID,
    token: str,
    base_url: str | None = None,
) -> str:
    """
    Builds the target dynamic customer web ordering link.
    """
    root = (base_url or settings.frontend_base_url).rstrip("/")
    return f"{root}/order/{branch_id}?table={table_id}&token={token}"


async def get_table_qr_detail(
    session: AsyncSession,
    tenant: TenantContext,
    business_id: UUID,
    branch_id: UUID,
    table_id: UUID,
    base_url: str | None = None,
) -> TableQRDetailResponse:
    """
    Retrieves full QR metadata and Base64 image for a table.
    """
    result = await session.execute(
        select(RestaurantTable)
        .options(
            selectinload(RestaurantTable.dining_area),
            selectinload(RestaurantTable.branch),
        )
        .where(
            RestaurantTable.id == table_id,
            RestaurantTable.branch_id == branch_id,
            RestaurantTable.business_id == business_id,
            RestaurantTable.organization_id == tenant.organization_id,
        )
    )
    table = result.scalar_one_or_none()
    if table is None:
        raise TenantNotFoundError("Table not found.")

    if not table.qr_code_token:
        table.qr_code_token = generate_qr_token()
        await session.commit()
        await session.refresh(table)

    ordering_url = build_ordering_url(
        branch_id=branch_id,
        table_id=table.id,
        token=table.qr_code_token,
        base_url=base_url,
    )
    qr_base64 = generate_qr_base64(ordering_url)

    return TableQRDetailResponse(
        table_id=table.id,
        table_number=table.table_number,
        name=table.name,
        dining_area_name_en=table.dining_area.name_en if table.dining_area else None,
        dining_area_name_km=table.dining_area.name_km if table.dining_area else None,
        branch_id=branch_id,
        branch_name_en=table.branch.name_en if table.branch else "",
        qr_token=table.qr_code_token,
        ordering_url=ordering_url,
        qr_base64=qr_base64,
    )


async def regenerate_table_qr_token(
    session: AsyncSession,
    tenant: TenantContext,
    business_id: UUID,
    branch_id: UUID,
    table_id: UUID,
    base_url: str | None = None,
) -> TableQRDetailResponse:
    """
    Regenerates a new cryptographic token for a table, invalidating the old QR.
    """
    result = await session.execute(
        select(RestaurantTable)
        .options(
            selectinload(RestaurantTable.dining_area),
            selectinload(RestaurantTable.branch),
        )
        .where(
            RestaurantTable.id == table_id,
            RestaurantTable.branch_id == branch_id,
            RestaurantTable.business_id == business_id,
            RestaurantTable.organization_id == tenant.organization_id,
        )
    )
    table = result.scalar_one_or_none()
    if table is None:
        raise TenantNotFoundError("Table not found.")

    old_token = table.qr_code_token
    table.qr_code_token = generate_qr_token()
    await session.commit()
    await session.refresh(table)

    await record_audit_log(
        session=session,
        action="TABLE_QR_REGENERATED",
        organization_id=tenant.organization_id,
        user_id=tenant.user_id,
        resource_type="table",
        resource_id=str(table_id),
        details={
            "table_number": table.table_number,
            "old_token_prefix": old_token[:8] if old_token else None,
            "new_token_prefix": (table.qr_code_token or "")[:8],
        },
    )
    await session.commit()

    logger.info(
        "Table QR token regenerated",
        table_id=str(table_id),
        number=table.table_number,
    )

    return await get_table_qr_detail(
        session=session,
        tenant=tenant,
        business_id=business_id,
        branch_id=branch_id,
        table_id=table_id,
        base_url=base_url,
    )


async def export_batch_table_qr_json(
    session: AsyncSession,
    tenant: TenantContext,
    business_id: UUID,
    branch_id: UUID,
    dining_area_id: UUID | None = None,
    base_url: str | None = None,
) -> TableBatchQRExportResponse:
    """
    Generates a list of all table QR codes and Base64 images for a branch or zone.
    """
    branch_res = await session.execute(
        select(Branch).where(
            Branch.id == branch_id,
            Branch.business_id == business_id,
            Branch.organization_id == tenant.organization_id,
        )
    )
    branch = branch_res.scalar_one_or_none()
    if branch is None:
        raise TenantNotFoundError("Branch not found.")

    query = (
        select(RestaurantTable)
        .options(selectinload(RestaurantTable.dining_area))
        .where(
            RestaurantTable.branch_id == branch_id,
            RestaurantTable.business_id == business_id,
            RestaurantTable.organization_id == tenant.organization_id,
            RestaurantTable.is_active.is_(True),
        )
    )
    if dining_area_id is not None:
        query = query.where(RestaurantTable.dining_area_id == dining_area_id)

    query = query.order_by(
        RestaurantTable.display_order.asc(), RestaurantTable.table_number.asc()
    )
    res = await session.execute(query)
    tables = res.scalars().all()

    qr_list: list[TableQRDetailResponse] = []
    for t in tables:
        if not t.qr_code_token:
            t.qr_code_token = generate_qr_token()
            session.add(t)

        ordering_url = build_ordering_url(
            branch_id=branch_id,
            table_id=t.id,
            token=t.qr_code_token,
            base_url=base_url,
        )
        qr_b64 = generate_qr_base64(ordering_url)
        qr_list.append(
            TableQRDetailResponse(
                table_id=t.id,
                table_number=t.table_number,
                name=t.name,
                dining_area_name_en=t.dining_area.name_en if t.dining_area else None,
                dining_area_name_km=t.dining_area.name_km if t.dining_area else None,
                branch_id=branch_id,
                branch_name_en=branch.name_en,
                qr_token=t.qr_code_token,
                ordering_url=ordering_url,
                qr_base64=qr_b64,
            )
        )

    await session.commit()

    return TableBatchQRExportResponse(
        branch_id=branch_id,
        branch_name_en=branch.name_en,
        total_count=len(qr_list),
        tables=qr_list,
    )


async def export_batch_table_qr_zip(
    session: AsyncSession,
    tenant: TenantContext,
    business_id: UUID,
    branch_id: UUID,
    dining_area_id: UUID | None = None,
    base_url: str | None = None,
    format: str = "png",
) -> tuple[bytes, str]:
    """
    Creates an in-memory ZIP archive containing individual QR images for all tables.
    """
    batch = await export_batch_table_qr_json(
        session=session,
        tenant=tenant,
        business_id=business_id,
        branch_id=branch_id,
        dining_area_id=dining_area_id,
        base_url=base_url,
    )

    store_name, store_logo_url = await get_business_qr_branding(session, business_id)

    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:
        for item in batch.tables:
            img_bytes, _ = generate_qr_image_bytes(
                item.ordering_url,
                format=format,
                styled=True,
                store_name=store_name,
                store_logo_url=store_logo_url,
                table_label=f"Table {item.table_number}",
            )
            clean_num = item.table_number.replace("/", "-").replace(" ", "_")
            file_name = f"{clean_num}_qr.{format}"
            zip_file.writestr(file_name, img_bytes)

    zip_buffer.seek(0)
    zip_filename = f"tables_qr_{batch.branch_name_en.replace(' ', '_')}.zip"
    return zip_buffer.getvalue(), zip_filename


async def verify_public_table(
    session: AsyncSession,
    branch_id: UUID,
    table_id: UUID,
    token: str,
) -> TablePublicVerifyResponse:
    """
    Validates a table verification token when a guest scans the table's QR code.
    """
    result = await session.execute(
        select(RestaurantTable)
        .options(
            selectinload(RestaurantTable.branch),
            selectinload(RestaurantTable.business),
            selectinload(RestaurantTable.dining_area),
        )
        .where(
            RestaurantTable.id == table_id,
            RestaurantTable.branch_id == branch_id,
        )
    )
    table = result.scalar_one_or_none()
    if table is None:
        raise TenantNotFoundError("Table not found.")

    if table.qr_code_token != token:
        raise TenantNotFoundError("Invalid or expired table QR verification token.")

    branch = table.branch
    business = table.business
    from app.services.branch_service import default_pay_first_for_business_type

    effective_pay_first = (
        branch.pay_first
        if (branch is not None and branch.pay_first is not None)
        else default_pay_first_for_business_type(business.business_type if business else None)
    )
    ordering_url = build_ordering_url(
        branch_id=branch_id,
        table_id=table.id,
        token=token,
    )

    return TablePublicVerifyResponse(
        is_valid=table.is_active and table.status != "out_of_service",
        table_id=table.id,
        table_number=table.table_number,
        table_name=table.name,
        status=table.status,  # type: ignore[arg-type]
        dining_area_name_en=table.dining_area.name_en if table.dining_area else None,
        dining_area_name_km=table.dining_area.name_km if table.dining_area else None,
        branch_id=branch_id,
        branch_name_en=branch.name_en if branch else "",
        business_id=business.id if business else table.business_id,
        business_name_en=business.name_en if business else "",
        business_type=business.business_type if business else "RESTAURANT",
        pay_first=effective_pay_first,
        currency="USD",
        ordering_url=ordering_url,
        logo_url=business.logo_url if business else None,
    )
