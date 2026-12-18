from decimal import Decimal

from django.db import transaction
from django.utils import timezone

from store.models import Categories, Products, ProductImages


ACCESSORIES = [
    ("DEMO-ACC-001", "Миша Apple Magic Mouse", "Apple", "Magic Mouse", 4349, 15, "mouse.svg"),
    ("DEMO-ACC-002", "Миша Logitech M185 Wireless", "Logitech", "M185", 799, 18, "recs/logitech-m185.png"),
    ("DEMO-ACC-003", "Миша Logitech G502 HERO", "Logitech", "G502 HERO", 2499, 9, "recs/logitech-g502.png"),
    ("DEMO-ACC-004", "Миша Logitech Pebble M350s", "Logitech", "Pebble M350s", 1599, 12, "mouse.svg"),
    ("DEMO-ACC-005", "Хаб Cablexpert USB-C 3-в-1", "Cablexpert", "A-CM-COMBO3-01", 599, 11, "hub.svg"),
    ("DEMO-ACC-006", "Хаб UGREEN USB-C 8-в-1", "UGREEN", "CM512", 2599, 7, "hub.svg"),
    ("DEMO-ACC-007", "Зовнішній SSD Kingston XS2000 500GB", "Kingston", "XS2000 500GB", 7999, 6, "ssd.svg"),
    ("DEMO-ACC-008", "Зовнішній SSD SanDisk Extreme 1TB", "SanDisk", "Extreme Portable SSD 1TB", 4999, 8, "ssd.svg"),
    ("DEMO-ACC-009", "Навушники Apple AirPods Pro 3", "Apple", "AirPods Pro 3", 15399, 6, "earbuds.svg"),
    ("DEMO-ACC-010", "Навушники Canyon OnRun 11 TWS", "Canyon", "OnRun 11", 1049, 14, "earbuds.svg"),
    ("DEMO-ACC-011", "Навушники Apple AirPods Max 2", "Apple", "AirPods Max 2", 33999, 4, "headphones.svg"),
    ("DEMO-ACC-012", "Навушники JBL T450BT", "JBL", "T450BT", 1499, 10, "recs/jbl-t450bt.png"),
    ("DEMO-ACC-013", "Навушники Sony WH-CH520", "Sony", "WH-CH520", 1999, 8, "recs/sony-wh-ch.png"),
    ("DEMO-ACC-014", "Клавіатура Apple Magic Keyboard UA", "Apple", "Magic Keyboard UA", 9999, 5, "keyboard.svg"),
    ("DEMO-ACC-015", "Клавіатура Logitech K380s", "Logitech", "K380s", 2199, 9, "keyboard.svg"),
    ("DEMO-ACC-016", "Кабель Baseus USB-C 1 м", "Baseus", "Superior USB-C 1m", 249, 20, "cable.svg"),
    ("DEMO-ACC-017", "Кабель UGREEN HDMI 2.1 2 м", "UGREEN", "HDMI 2.1 2m", 899, 13, "cable.svg"),
    ("DEMO-ACC-018", "Смарт-годинник Apple Watch SE 3", "Apple", "Watch SE 3 44mm", 19199, 5, "watch.svg"),
    ("DEMO-ACC-019", "Підставка AXAGON STND-LRB", "AXAGON", "STND-LRB", 3799, 7, "stand.svg"),
    ("DEMO-ACC-020", "Охолоджувальна підставка Trust GXT 278", "Trust", "GXT 278", 1299, 11, "stand.svg"),
    ("DEMO-ACC-021", "Блок живлення Merlion Asus 45W", "Merlion", "Asus 45W", 379, 12, "charger.svg"),
    ("DEMO-ACC-022", "Зарядний пристрій UGREEN Nexode 65W", "UGREEN", "Nexode 65W", 1699, 9, "charger.svg"),
    ("DEMO-ACC-023", "Сумка для ноутбука Case Logic 15.6\"", "Case Logic", "15.6-inch Laptop Bag", 1899, 7, "recs/case-logic-bag.png"),
    ("DEMO-ACC-024", "Сумка для ноутбука Picard 15.6\"", "Picard", "Laptop Bag 15.6", 2799, 6, "recs/picard-bag.png"),
    ("DEMO-ACC-025", "Вебкамера A4Tech Full HD 1080p", "A4Tech", "PK-925H", 1599, 10, "webcam.svg"),
    ("DEMO-ACC-026", "Килимок для миші Razer Strider", "Razer", "Strider", 1199, 16, "mousepad.svg"),
]

def seed():
    with transaction.atomic():
        parent = Categories.objects.get(slug="laptops-computers")
        category, _ = Categories.objects.get_or_create(
            slug="computer-accessories",
            defaults={
                "parent": parent,
                "name": "Аксесуари для ноутбуків",
                "description": "Миші, навушники, сумки та інші аксесуари",
                "image_url": "img/categories/laptops.png",
                "sort_order": 7,
                "is_active": 1,
            },
        )
        if category.parent_id != parent.id or category.name != "Аксесуари для ноутбуків":
            category.parent = parent
            category.name = "Аксесуари для ноутбуків"
            category.description = "Миші, навушники, сумки та інші аксесуари"
            category.image_url = "img/categories/laptops.png"
            category.sort_order = 7
            category.is_active = 1
            category.save()

        now = timezone.now()
        for index, (article, name, brand, model, price, stock, image_path) in enumerate(ACCESSORIES, 1):
            if image_path.lower().endswith(".svg"):
                continue
            image_url = "img/" + image_path if image_path.startswith("recs/") else "img/accessories/" + image_path
            product, _ = Products.objects.get_or_create(
                article=article,
                defaults={
                    "category": category,
                    "name": name,
                    "brand": brand,
                    "model": model,
                    "description": "Аксесуар для ноутбуків та комп’ютерної техніки.",
                    "price": Decimal(price),
                    "old_price": None,
                    "stock_quantity": stock,
                    "sort_order": index,
                    "is_active": 1,
                    "created_at": now,
                    "updated_at": now,
                },
            )
            if product.category_id != category.id:
                product.category = category
                product.save(update_fields=["category"])
            ProductImages.objects.update_or_create(
                product=product,
                sort_order=0,
                defaults={
                    "image_url": image_url,
                    "alt_text": name[:220],
                    "is_main": 1,
                },
            )

    count = Products.objects.filter(category=category).count()
    available = Products.objects.filter(category=category, is_active=True, stock_quantity__gt=0).count()
    print("Категорія:", category.name)
    print("Аксесуарів у базі:", count)
    print("З них у наявності:", available)


if __name__ == "__main__":
    seed()
