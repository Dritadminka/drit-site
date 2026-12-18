"""Apply the product photo/description rules to the current local catalog."""

import json
import os
from datetime import datetime
from pathlib import Path

import django

BASE_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BASE_DIR.parent
DATA_DIR = PROJECT_DIR / "data"
PUBLIC_DIR = PROJECT_DIR / "public"

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "comfy_api.settings")
django.setup()

from django.db import transaction
from django.utils import timezone

from store.models import ProductAttributes, ProductImages, Products


def image_exists(image_url):
    value = (image_url or "").strip()
    if value.startswith(("http://", "https://")):
        return True
    value = value.lstrip("/")
    if value.startswith("img/"):
        value = value[4:]
    return (PUBLIC_DIR / "img" / value).is_file()


def laptop_gallery_map():
    path = DATA_DIR / "laptop-galleries.json"
    return json.loads(path.read_text(encoding="utf-8"))


def product_photos(product, galleries):
    urls = set()
    for url in ProductImages.objects.filter(product_id=product.id).values_list("image_url", flat=True):
        if image_exists(url):
            urls.add(url)

    gallery = galleries.get(product.article, [])
    if product.article == "DEMO-LAP-05":
        gallery = [f"img/product/gallery/{index}.png" for index in range(1, 8)]

    for url in gallery:
        if image_exists(url):
            urls.add(url)
    return urls


def description_for(product):
    title = (product.name or "").rstrip(". ")
    return (
        f"{title} — ноутбук бренду {product.brand}. "
        "На фото нижче можна роздивитися зовнішній вигляд і деталі саме цієї моделі."
    )


def description_for_phone(product):
    title = (product.name or "").rstrip(". ")
    return (
        f"{title}. Основні характеристики цієї моделі та її фото наведені на сторінці товару."
    )


def main():
    galleries = laptop_gallery_map()
    active_products = list(Products.objects.filter(is_active=True).order_by("id"))
    changes = []
    for product in active_products:
        photos = product_photos(product, galleries)
        keep_active = len(photos) > 1 or (
            product.category.slug == "smartphones" and len(photos) >= 1
        )
        attributes = list(
            ProductAttributes.objects.filter(product_id=product.id).order_by("sort_order", "id")
        )
        next_description = product.description
        if keep_active and product.category.slug == "laptops-computers":
            next_description = description_for(product)
        elif keep_active and product.category.slug == "smartphones":
            next_description = description_for_phone(product)
        changes.append({
            "product": product,
            "photos": len(photos),
            "keep_active": keep_active,
            "description": next_description,
        })

    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    backup_path = BASE_DIR / f"product-description-backup-{stamp}.json"
    backup = [
        {
            "id": change["product"].id,
            "article": change["product"].article,
            "is_active": bool(change["product"].is_active),
            "description": change["product"].description,
            "photo_count_used": change["photos"],
        }
        for change in changes
    ]
    backup_path.write_text(
        json.dumps(backup, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    now = timezone.now()
    disabled = []
    updated = []
    with transaction.atomic():
        for change in changes:
            product = change["product"]
            fields = []
            if not change["keep_active"]:
                product.is_active = False
                fields.append("is_active")
                disabled.append(product.article)
            if change["keep_active"] and product.category.slug in {"laptops-computers", "smartphones"}:
                product.description = change["description"]
                fields.append("description")
                updated.append(product.article)
            if fields:
                product.updated_at = now
                fields.append("updated_at")
                product.save(update_fields=fields)

    print(f"Backup: {backup_path}")
    print(f"Active before: {len(active_products)}")
    print(f"Descriptions written: {len(updated)} ({', '.join(updated)})")
    print(f"Products deactivated: {len(disabled)} ({', '.join(disabled)})")
    print(f"Active now: {Products.objects.filter(is_active=True).count()}")


if __name__ == "__main__":
    main()
