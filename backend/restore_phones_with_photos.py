"""Keep smartphone products active only when at least one real photo exists."""

import os
from pathlib import Path

import django

BASE_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BASE_DIR.parent
PUBLIC_DIR = PROJECT_DIR / "public"
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "comfy_api.settings")
django.setup()

from django.db import transaction
from django.utils import timezone

from store.models import Categories, ProductImages, Products


def image_exists(url):
    value = (url or "").strip()
    if value.startswith(("http://", "https://")):
        return True
    value = value.lstrip("/")
    if value.startswith("img/"):
        value = value[4:]
    return (PUBLIC_DIR / "img" / value).is_file()


def main():
    category = Categories.objects.filter(slug="smartphones").first()
    if category is None:
        raise SystemExit("Категорія smartphones не знайдена")

    products = list(
        Products.objects.filter(category=category, name__icontains="смартфон").order_by("id")
    )
    non_phone_products = Products.objects.filter(category=category).exclude(
        name__icontains="смартфон"
    )
    now = timezone.now()
    active = []
    inactive = []
    with transaction.atomic():
        non_phone_products.update(is_active=False, updated_at=now)
        for product in products:
            photos = [
                url for url in ProductImages.objects.filter(product_id=product.id)
                .values_list("image_url", flat=True)
                if image_exists(url)
            ]
            has_photo = bool(photos)
            product.is_active = has_photo
            if has_photo:
                product.description = (
                    f"{product.name.rstrip('. ')}. Основні характеристики цієї моделі "
                    "та її фото наведені на сторінці товару."
                )
                active.append(product.article)
            else:
                inactive.append(product.article)
            product.updated_at = now
            product.save(update_fields=["is_active", "description", "updated_at"])

    print(f"Активні смартфони з фото: {len(active)} — {', '.join(active)}")
    print(f"Вимкнені смартфони без фото: {len(inactive)} — {', '.join(inactive)}")
    print(f"Усього активних товарів: {Products.objects.filter(is_active=True).count()}")


if __name__ == "__main__":
    main()
