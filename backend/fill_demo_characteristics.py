import os
import random

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "comfy_api.settings")
import django
django.setup()

from django.db import transaction
from store.models import Products, ProductAttributes


def choose(rng, options):
    return rng.choice(options)


def laptop_specs(product, rng):
    title = (product.name or "").lower()
    brand = (product.brand or "").lower()
    is_apple = brand == "apple"
    gaming = any(word in title for word in ("ігров", "nitro", "legion", "loq", "tuf", "thin 15", "rg5050"))

    if is_apple:
        cpu = choose(rng, ["Apple M5", "Apple M4", "Apple A18 Pro"])
        ram = choose(rng, ["8", "16", "24"])
        storage = choose(rng, ["256", "512", "1024"])
        gpu = choose(rng, ["Apple GPU 8-core", "Apple GPU 10-core"])
        os_name = "macOS"
        screen = choose(rng, ["13,6", "15,3", "16,2"])
    else:
        cpu_options = {
            "acer": ["Intel Core i5", "AMD Ryzen 5", "Intel Core i7"],
            "lenovo": ["Intel Core i5", "AMD Ryzen 5", "Intel Core i7", "AMD Ryzen 7"],
            "asus": ["Intel Core i5", "AMD Ryzen 5", "Intel Core i7"],
            "hp": ["Intel Core i5", "AMD Ryzen 5", "Intel Core i7"],
            "msi": ["Intel Core i5", "Intel Core i7", "AMD Ryzen 7"],
            "dream machines": ["Intel Core i7", "Intel Core i9", "AMD Ryzen 7"],
        }
        cpu = choose(rng, cpu_options.get(brand, ["Intel Core i5", "AMD Ryzen 5", "Intel Core i7"]))
        ram = choose(rng, ["16", "16", "32"] if gaming else ["8", "16", "16"])
        storage = choose(rng, ["512", "512", "1024"])
        gpu_options = (
            ["NVIDIA GeForce RTX 3050", "NVIDIA GeForce RTX 4050", "NVIDIA GeForce RTX 5060"]
            if gaming
            else ["Intel UHD Graphics", "Intel Iris Xe", "AMD Radeon Graphics"]
        )
        gpu = choose(rng, gpu_options)
        os_name = "Windows 11"
        screen = choose(rng, ["15,6", "16"] if gaming else ["14", "15,6", "16"])

    return [
        ("Діагональ екрану", screen, "дюйма"),
        ("Модель центрального процесора", cpu, ""),
        ("Обсяг ОЗП", ram, "ГБ"),
        ("Обсяг накопичувача", storage, "ГБ"),
        ("Модель графічного процесора", gpu, ""),
        ("Операційна система", os_name, ""),
        ("Вага", choose(rng, ["1,4", "1,6", "1,8", "2,2"]), "кг"),
    ]


def phone_specs(product, rng):
    title = (product.name or "").lower()
    if "iphone 18" in title:
        screen, ram = "6,9", "12"
        storage = choose(rng, ["256", "512"])
        os_name, camera = "iOS 27", "48 + 48 + 48"
    else:
        screen = choose(rng, ["6,1", "6,5", "6,7", "6,8"])
        ram = choose(rng, ["8", "12", "16"])
        storage = choose(rng, ["128", "256", "512"])
        os_name = "Android 16"
        camera = choose(rng, ["50 + 12", "50 + 50 + 12", "200 + 50 + 12"])
    return [
        ("Діагональ екрану", screen, "дюйма"),
        ("Обсяг ОЗП", ram, "ГБ"),
        ("Обсяг накопичувача", storage, "ГБ"),
        ("Операційна система", os_name, ""),
        ("Основна камера", camera, "Мп"),
        ("Підтримка 5G", "Так", ""),
        ("Частота оновлення екрану", choose(rng, ["90", "120"]), "Гц"),
    ]


def get_specs(product, rng):
    category = product.category.slug
    title = (product.name or "").lower()

    if category == "laptops-computers":
        return laptop_specs(product, rng)

    if category == "smartphones" and ("годинник" in title or "watch" in title):
        return [
            ("Тип пристрою", "Смарт-годинник", ""),
            ("Діагональ екрану", choose(rng, ["1,4", "1,5", "1,6"]), "дюйма"),
            ("Тип дисплея", "Super AMOLED", ""),
            ("Розмір корпусу", choose(rng, ["40", "44", "46"]), "мм"),
            ("Захист від води", choose(rng, ["5 ATM", "IP68"]), ""),
            ("Час автономної роботи", choose(rng, ["до 24", "до 36", "до 40"]), "год"),
            ("Операційна система", "Wear OS", ""),
        ]

    if category == "smartphones":
        return phone_specs(product, rng)

    if category == "audio-accessories":
        return [
            ("Тип", "Бездротові навушники TWS", ""),
            ("Підключення", "Bluetooth 5.3", ""),
            ("Час роботи навушників", choose(rng, ["5", "6", "8"]), "год"),
            ("Час роботи з футляром", choose(rng, ["20", "24", "30"]), "год"),
            ("Захист від вологи", choose(rng, ["IPX4", "IPX5"]), ""),
        ]

    if "ecoflow" in title or category == "energy":
        return [
            ("Тип пристрою", "Портативна зарядна станція", ""),
            ("Ємність батареї", choose(rng, ["1024", "1536", "2048"]), "Вт·год"),
            ("Номінальна потужність", choose(rng, ["1800", "2400", "3000"]), "Вт"),
            ("Тип акумулятора", "LiFePO4", ""),
            ("Ресурс батареї", choose(rng, ["3000", "3500", "4000"]), "циклів"),
            ("Гарантія", "24", "міс."),
        ]

    if "сковорода" in title:
        return [
            ("Тип посуду", "Сковорода", ""),
            ("Діаметр", choose(rng, ["24", "26", "28"]), "см"),
            ("Матеріал корпусу", "Алюміній", ""),
            ("Внутрішнє покриття", "Антипригарне", ""),
            ("Сумісність з плитами", "Газова, електрична, індукційна", ""),
            ("Можна мити в посудомийній машині", "Так", ""),
        ]

    if "каструля" in title or "tefal" in title:
        return [
            ("Тип посуду", "Каструля", ""),
            ("Діаметр", "24", "см"),
            ("Обсяг", choose(rng, ["4,5", "5", "5,2"]), "л"),
            ("Матеріал", "Нержавіюча сталь", ""),
            ("Сумісність з плитами", "Усі типи плит", ""),
            ("Можна мити в посудомийній машині", "Так", ""),
        ]

    if "геймпад" in title or category == "tv-multimedia":
        return [
            ("Тип пристрою", "Бездротовий геймпад", ""),
            ("Сумісність", "PlayStation 5, Windows PC", ""),
            ("Підключення", "Bluetooth, USB-C", ""),
            ("Вібровіддача", "Так", ""),
            ("Вбудований мікрофон", "Так", ""),
            ("Колір", choose(rng, ["Чорний", "Білий"]), ""),
        ]

    return [
        ("Тип товару", "Побутова техніка", ""),
        ("Матеріал", "Метал і пластик", ""),
        ("Гарантія", "12", "міс."),
    ]


products = list(Products.objects.select_related("category").order_by("id"))
created = 0
preserved = 0

with transaction.atomic():
    for product in products:
        if ProductAttributes.objects.filter(product_id=product.id).exists():
            preserved += 1
            continue
        rng = random.Random(20261211 + product.id * 7919)
        rows = get_specs(product, rng)
        ProductAttributes.objects.bulk_create([
            ProductAttributes(
                product_id=product.id,
                name=name,
                value=str(value),
                unit=unit or None,
                sort_order=position,
            )
            for position, (name, value, unit) in enumerate(rows, 1)
        ])
        created += len(rows)

print(f"Товарів перевірено: {len(products)}")
print(f"Товарів із готовими характеристиками, залишених без змін: {preserved}")
print(f"Нових характеристик додано: {created}")
