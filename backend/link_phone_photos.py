"""Attach prepared local smartphone photos to their matching catalog products."""

import json
import os
from datetime import datetime
from pathlib import Path

import django

BASE_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BASE_DIR.parent
PUBLIC_DIR = PROJECT_DIR / "public"
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "comfy_api.settings")
django.setup()

from django.db import transaction
from django.utils import timezone

from store.models import ProductImages, Products


ARTICLES = (
    "DEMO-PHONE-03",
    "DEMO-PHONE-05",
    "DEMO-PHONE-13",
    "DEMO-PHONE-15",
    "DEMO-PHONE-08",
)


def main():
    records = []
    for article in ARTICLES:
        product = Products.objects.filter(article=article).first()
        if product is None or product.category.slug != "smartphones":
            raise SystemExit(f"Товар {article} не знайдений у категорії smartphones")

        folder = PUBLIC_DIR / "img" / "phones" / article
        photos = sorted(folder.glob("*.jpg"))
        if len(photos) < 1:
            raise SystemExit(f"Для товару {article} не підготовлені фото")
        records.append((product, photos))

    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    backup_path = BASE_DIR / f"phone-photo-link-backup-{stamp}.json"
    backup = []
    for product, _ in records:
        backup.append({
            "article": product.article,
            "is_active": bool(product.is_active),
            "description": product.description,
            "images": list(
                ProductImages.objects.filter(product=product)
                .order_by("sort_order", "id")
                .values("image_url", "alt_text", "sort_order", "is_main")
            ),
        })
    backup_path.write_text(json.dumps(backup, ensure_ascii=False, indent=2), encoding="utf-8")

    now = timezone.now()
    linked = 0
    with transaction.atomic():
        for product, photos in records:
            ProductImages.objects.filter(product=product).update(is_main=0)
            for index, photo_path in enumerate(photos, start=1):
                image_url = photo_path.relative_to(PUBLIC_DIR).as_posix()
                image, created = ProductImages.objects.get_or_create(
                    product=product,
                    image_url=image_url,
                    defaults={
                        "alt_text": product.name,
                        "sort_order": index,
                        "is_main": int(index == 1),
                    },
                )
                if not created:
                    image.alt_text = product.name
                    image.sort_order = index
                    image.is_main = int(index == 1)
                    image.save(update_fields=["alt_text", "sort_order", "is_main"])
                linked += 1

            product.is_active = True
            product.description = (
                f"{product.name.rstrip('. ')}. Основні характеристики цієї моделі "
                "та її фото наведені на сторінці товару."
            )
            product.updated_at = now
            product.save(update_fields=["is_active", "description", "updated_at"])

    print(f"Фото прив’язано: {linked}")
    print(f"Товарів оновлено: {len(records)}")
    print(f"Резервна копія: {backup_path}")


if __name__ == "__main__":
    main()
