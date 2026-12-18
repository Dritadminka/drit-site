import json
from decimal import Decimal
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from store.models import Categories, Products, ProductAttributes


class Command(BaseCommand):
    help = "Завантажує демонстраційні смартфони з data/phones.json у базу магазину"

    def handle(self, *args, **options):
        source = Path(settings.BASE_DIR).parent / "data" / "phones.json"
        try:
            phones = json.loads(source.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            raise CommandError(f"Не вдалося прочитати {source}: {exc}") from exc

        category = Categories.objects.filter(slug="smartphones", is_active=True).first()
        if category is None:
            raise CommandError("У базі немає активної категорії smartphones")

        created_count = 0
        skipped_count = 0
        now = timezone.now()
        with transaction.atomic():
            for index, item in enumerate(phones, start=1):
                article = f"DEMO-PHONE-{index:02d}"
                if Products.objects.filter(article=article).exists():
                    skipped_count += 1
                    continue

                specs = item.get("specs", [])
                product = Products.objects.create(
                    category=category,
                    name=item["n"],
                    brand=item["brand"],
                    model=None,
                    article=article,
                    description="Демонстраційний товар із макета фронтенду. Характеристики наведені для прикладу.",
                    price=Decimal(str(item["price"])),
                    old_price=Decimal(str(item["old"])) if item.get("old") else None,
                    stock_quantity=5,
                    sort_order=index,
                    is_active=True,
                    created_at=now,
                    updated_at=now,
                )

                attributes = []
                labels = ["Діагональ екрану", "Обсяг ОЗП", "Обсяг накопичувача", "Операційна система"]
                for order, (label, value) in enumerate(zip(labels, specs), start=1):
                    attributes.append(ProductAttributes(
                        product=product,
                        name=label,
                        value=str(value),
                        unit="",
                        sort_order=order,
                    ))
                if item.get("color"):
                    attributes.append(ProductAttributes(
                        product=product,
                        name="Колір",
                        value=str(item["color"]),
                        unit="",
                        sort_order=len(attributes) + 1,
                    ))
                for class_name in item.get("cls", []):
                    attributes.append(ProductAttributes(
                        product=product,
                        name="Клас",
                        value=str(class_name),
                        unit="",
                        sort_order=len(attributes) + 1,
                    ))
                ProductAttributes.objects.bulk_create(attributes)
                created_count += 1

        self.stdout.write(self.style.SUCCESS(
            f"Створено телефонів: {created_count}; пропущено вже наявних: {skipped_count}. "
            "Демонстраційний залишок для нових записів: 5 шт.; фото відсутні."
        ))
