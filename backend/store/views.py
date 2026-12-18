from django.http import JsonResponse
from django.db import IntegrityError, transaction
from django.db.models import Q
from django.conf import settings
from django.core.mail import send_mail
import json
import uuid
from pathlib import Path
from decimal import Decimal
import logging

from .models import (
    Categories,
    Products,
    ProductImages,
    ProductAttributes,
    Users,
    Favorites,
    Carts,
    CartItems,
    Orders,
    OrderItems,
    AdminArchivedOrders,
)
import os
import firebase_admin
from firebase_admin import auth as firebase_auth, credentials
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST, require_http_methods

logger = logging.getLogger(__name__)
ADMIN_EMAIL = "dirtadminka@gmail.com"


def admin_authorized(request):
    header = request.headers.get("Authorization", "")
    if not header.startswith("Bearer "):
        return None, JsonResponse({"error": "Увійдіть через Google"}, status=401)

    id_token = header.removeprefix("Bearer ").strip()
    try:
        app = firebase_admin.get_app()
    except ValueError:
        key_path = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS")
        if not key_path:
            return None, JsonResponse({"error": "Firebase Admin SDK не налаштований"}, status=503)
        try:
            app = firebase_admin.initialize_app(credentials.Certificate(key_path))
        except Exception:
            logger.exception("Не вдалося завантажити ключ Firebase для адмінки")
            return None, JsonResponse({"error": "Не вдалося налаштувати Firebase"}, status=503)

    try:
        claims = firebase_auth.verify_id_token(id_token, app=app)
    except Exception:
        return None, JsonResponse({"error": "Firebase-токен недійсний"}, status=401)

    email = str(claims.get("email", "")).strip().lower()
    if not email or not claims.get("email_verified"):
        return None, JsonResponse(
            {"error": "Для входу в адмін-панель потрібен підтверджений Google-акаунт"},
            status=403,
        )
    return email, None


def category_list(request):
    categories = list(
        Categories.objects.filter(is_active=True, parent__isnull=True).values(
            "id",
            "parent_id",
            "name",
            "slug",
            "description",
            "image_url",
            "sort_order",
        )
    )
    return JsonResponse(
        categories,
        safe=False,
        json_dumps_params={"ensure_ascii": False},
    )



def product_list(request):
    sort_options = {
        "position": "sort_order",
        "price_asc": "price",
        "price_desc": "-price",
        "name": "name",
        "newest": "-created_at",
    }

    sort = request.GET.get("sort", "position")
    if sort not in sort_options:
        return JsonResponse({"error": "Невідоме сортування"}, status=400)

    products_query = Products.objects.filter(is_active=True, stock_quantity__gt=0)
    category_slug = request.GET.get("category", "").strip()
    if category_slug:
        products_query = products_query.filter(category__slug=category_slug)

    search_query = request.GET.get("q", "").strip()
    for term in search_query.split():
        products_query = products_query.filter(
            Q(name__icontains=term)
            | Q(brand__icontains=term)
            | Q(model__icontains=term)
            | Q(article__icontains=term)
            | Q(description__icontains=term)
        )

    products = list(
        products_query
        .order_by(sort_options[sort], "id")
        .values(
            "id",
            "category_id",
            "category__slug",
            "name",
            "brand",
            "model",
            "article",
            "description",
            "price",
            "old_price",
            "stock_quantity",
            "sort_order",
            "created_at",
        )
    )

    image_rows = ProductImages.objects.filter(
        product_id__in=[product["id"] for product in products],
        is_main=True,
    ).order_by("sort_order", "id").values("product_id", "image_url")

    images_by_product = {}
    for image in image_rows:
        images_by_product.setdefault(image["product_id"], image["image_url"])

    for product in products:
        product["image_url"] = images_by_product.get(product["id"])

    attribute_rows = ProductAttributes.objects.filter(
        product_id__in=[product["id"] for product in products],
    ).order_by("sort_order", "id").values(
        "product_id", "name", "value", "unit", "sort_order"
    )
    attributes_by_product = {}
    for attribute in attribute_rows:
        attributes_by_product.setdefault(attribute["product_id"], []).append({
            "name": attribute["name"],
            "value": attribute["value"],
            "unit": attribute["unit"],
            "sort_order": attribute["sort_order"],
        })
    for product in products:
        product["attributes"] = attributes_by_product.get(product["id"], [])

    return JsonResponse(
        products,
        safe=False,
        json_dumps_params={"ensure_ascii": False},
    )


@require_GET
def product_detail(request, product_id):
    product = Products.objects.filter(
        id=product_id,
        is_active=True,
    ).values(
        "id",
        "category_id",
        "category__slug",
        "name",
        "brand",
        "model",
        "article",
        "description",
        "price",
        "old_price",
        "stock_quantity",
        "sort_order",
        "created_at",
    ).first()

    if product is None:
        return JsonResponse({"error": "Товар не знайдено"}, status=404)

    product_images = list(
        ProductImages.objects
        .filter(product_id=product_id)
        .order_by("sort_order", "id")
        .values("image_url", "is_main")
    )
    product["gallery"] = [image["image_url"] for image in product_images]
    product["image_url"] = next(
        (image["image_url"] for image in product_images if image["is_main"]),
        product["gallery"][0] if product["gallery"] else None,
    )
    product["attributes"] = list(
        ProductAttributes.objects
        .filter(product_id=product_id)
        .order_by("sort_order", "id")
        .values("name", "value", "unit", "sort_order")
    )

    return JsonResponse(product, json_dumps_params={"ensure_ascii": False})


@csrf_exempt
@require_GET
def admin_overview(request):
    _, error = admin_authorized(request)
    if error:
        return error
    return JsonResponse({
        "orders": Orders.objects.count(),
        "new_orders": Orders.objects.filter(status="Нове").count(),
        "products": Products.objects.count(),
        "clients": Users.objects.exclude(email__iexact=ADMIN_EMAIL).count(),
    })


@csrf_exempt
@require_GET
def admin_orders(request):
    _, error = admin_authorized(request)
    if error:
        return error
    archived_ids = AdminArchivedOrders.objects.values_list("order_id", flat=True)
    orders_query = Orders.objects.select_related("user")
    is_archived = request.GET.get("archived") == "1"
    if is_archived:
        orders_query = orders_query.filter(id__in=archived_ids)
    else:
        orders_query = orders_query.exclude(id__in=archived_ids)
    orders = list(orders_query.order_by("-created_at", "-id"))
    order_ids = [order.id for order in orders]
    item_rows = OrderItems.objects.filter(order_id__in=order_ids).order_by("id")
    items_by_order = {}
    for item in item_rows:
        items_by_order.setdefault(item.order_id, []).append({
            "name": item.product_name,
            "article": item.product_article,
            "quantity": item.quantity,
            "unit_price": str(item.unit_price),
            "line_total": str(item.line_total),
        })
    return JsonResponse([
        {
            "id": order.id,
            "order_number": order.order_number,
            "status": order.status,
            "total_amount": str(order.total_amount),
            "created_at": order.created_at.isoformat() if order.created_at else None,
            "email": order.user.email,
            "recipient_name": order.recipient_name,
            "recipient_phone": order.recipient_phone,
            "delivery_method": order.delivery_method,
            "delivery_address": order.delivery_address,
            "payment_method": order.payment_method,
            "archived": is_archived,
            "items": items_by_order.get(order.id, []),
        }
        for order in orders
    ], safe=False, json_dumps_params={"ensure_ascii": False})


@csrf_exempt
@require_POST
def admin_archive_order(request, order_id):
    _, error = admin_authorized(request)
    if error:
        return error
    order = Orders.objects.filter(id=order_id).first()
    if order is None:
        return JsonResponse({"error": "Замовлення не знайдено"}, status=404)
    if order.status not in {"Нове", "Підтверджено", "Виконується", "Виконано", "Скасовано"}:
        return JsonResponse({"error": "Невідомий статус замовлення"}, status=400)
    AdminArchivedOrders.objects.get_or_create(
        order_id=order.id,
        defaults={"archived_at": timezone.now()},
    )
    return JsonResponse({"message": "Замовлення переміщено до архіву"})


@csrf_exempt
@require_POST
def admin_restore_order(request, order_id):
    _, error = admin_authorized(request)
    if error:
        return error
    deleted, _ = AdminArchivedOrders.objects.filter(order_id=order_id).delete()
    if not deleted:
        return JsonResponse({"error": "Замовлення не знайдено в архіві"}, status=404)
    return JsonResponse({"message": "Замовлення повернуто з архіву"})


@csrf_exempt
@require_http_methods(["DELETE"])
def admin_delete_archived_order(request, order_id):
    _, error = admin_authorized(request)
    if error:
        return error

    if not AdminArchivedOrders.objects.filter(order_id=order_id).exists():
        return JsonResponse({"error": "Замовлення не знайдено в архіві"}, status=404)
    order = Orders.objects.filter(id=order_id).first()
    if order is None:
        AdminArchivedOrders.objects.filter(order_id=order_id).delete()
        return JsonResponse({"error": "Замовлення вже відсутнє в базі"}, status=404)

    try:
        with transaction.atomic():
            order.delete()
    except Exception:
        logger.exception("Не вдалося остаточно видалити архівне замовлення %s", order_id)
        return JsonResponse({"error": "Не вдалося видалити замовлення"}, status=409)
    return JsonResponse({"message": "Архівне замовлення остаточно видалено"})


@csrf_exempt
@require_http_methods(["DELETE"])
def admin_clear_archive(request):
    _, error = admin_authorized(request)
    if error:
        return error

    archived_order_ids = list(
        AdminArchivedOrders.objects.values_list("order_id", flat=True)
    )
    if not archived_order_ids:
        return JsonResponse({"message": "Архів уже порожній", "deleted_count": 0})
    try:
        with transaction.atomic():
            Orders.objects.filter(id__in=archived_order_ids).delete()
    except Exception:
        logger.exception("Не вдалося остаточно очистити архів замовлень")
        return JsonResponse({"error": "Не вдалося очистити архів"}, status=409)
    return JsonResponse({
        "message": "Архівні замовлення остаточно видалено",
        "deleted_count": len(archived_order_ids),
    })


@csrf_exempt
@require_POST
def admin_archive_order_list(request):
    _, error = admin_authorized(request)
    if error:
        return error
    try:
        data = json.loads(request.body or "{}")
    except (TypeError, ValueError):
        return JsonResponse({"error": "Некоректний JSON"}, status=400)
    status = data.get("status") if isinstance(data, dict) else None
    if not isinstance(status, str) or status not in {"Нове", "Підтверджено", "Виконується", "Виконано", "Скасовано"}:
        return JsonResponse({"error": "Оберіть воронку замовлень для архівування"}, status=400)
    archived_ids = AdminArchivedOrders.objects.values_list("order_id", flat=True)
    ids = list(Orders.objects.filter(status=status).exclude(id__in=archived_ids).values_list("id", flat=True))
    now = timezone.now()
    AdminArchivedOrders.objects.bulk_create(
        [AdminArchivedOrders(order_id=order_id, archived_at=now) for order_id in ids],
        ignore_conflicts=True,
    )
    return JsonResponse({"message": "Список переміщено до архіву", "archived_count": len(ids)})


@csrf_exempt
@require_http_methods(["PATCH"])
def admin_order_status(request, order_id):
    _, error = admin_authorized(request)
    if error:
        return error
    try:
        data = json.loads(request.body or "{}")
    except (TypeError, ValueError):
        return JsonResponse({"error": "Некоректний JSON"}, status=400)
    allowed = {"Нове", "Підтверджено", "Виконується", "Виконано", "Скасовано"}
    status = data.get("status") if isinstance(data, dict) else None
    if not isinstance(status, str) or status not in allowed:
        return JsonResponse({"error": "Невідомий статус замовлення"}, status=400)
    updated = Orders.objects.filter(id=order_id).update(status=status, updated_at=timezone.now())
    if not updated:
        return JsonResponse({"error": "Замовлення не знайдено"}, status=404)
    return JsonResponse({"message": "Статус замовлення оновлено", "status": status})


@csrf_exempt
@require_GET
def admin_clients(request):
    _, error = admin_authorized(request)
    if error:
        return error
    clients = Users.objects.exclude(email__iexact=ADMIN_EMAIL).order_by("-created_at", "-id")
    return JsonResponse([
        {
            "id": client.id,
            "name": client.display_name or " ".join(filter(None, [client.first_name, client.last_name])) or "Без імені",
            "email": client.email or "",
            "phone": client.phone or "",
            "is_blocked": bool(client.is_blocked),
            "created_at": client.created_at.isoformat() if client.created_at else None,
        }
        for client in clients
    ], safe=False, json_dumps_params={"ensure_ascii": False})


@csrf_exempt
@require_http_methods(["PATCH"])
def admin_client_block(request, client_id):
    _, error = admin_authorized(request)
    if error:
        return error
    try:
        data = json.loads(request.body or "{}")
    except (TypeError, ValueError):
        return JsonResponse({"error": "Некоректний JSON"}, status=400)
    if not isinstance(data, dict) or not isinstance(data.get("is_blocked"), bool):
        return JsonResponse({"error": "Передайте стан блокування"}, status=400)
    client = Users.objects.exclude(email__iexact=ADMIN_EMAIL).filter(id=client_id).first()
    if client is None:
        return JsonResponse({"error": "Клієнта не знайдено"}, status=404)
    client.is_blocked = data["is_blocked"]
    client.updated_at = timezone.now()
    client.save(update_fields=["is_blocked", "updated_at"])
    return JsonResponse({"message": "Дані клієнта оновлено", "is_blocked": bool(client.is_blocked)})


@csrf_exempt
@require_http_methods(["GET", "POST"])
def admin_products(request):
    _, error = admin_authorized(request)
    if error:
        return error
    if request.method == "POST":
        return admin_product_create(request)

    products = list(Products.objects.select_related("category").order_by("sort_order", "id"))
    product_ids = [product.id for product in products]
    image_rows = ProductImages.objects.filter(product_id__in=product_ids, is_main=True).order_by("sort_order", "id").values("product_id", "image_url")
    images = {}
    for image in image_rows:
        images.setdefault(image["product_id"], image["image_url"])
    product_data = [
        {
            "id": product.id,
            "name": product.name,
            "article": product.article,
            "brand": product.brand,
            "model": product.model,
            "description": product.description,
            "category": product.category.name,
            "category_id": product.category_id,
            "category_slug": product.category.slug,
            "price": str(product.price),
            "old_price": str(product.old_price) if product.old_price is not None else None,
            "stock_quantity": product.stock_quantity,
            "is_active": bool(product.is_active),
            "image_url": images.get(product.id, ""),
        }
        for product in products
    ]
    categories = list(Categories.objects.filter(is_active=True).order_by("sort_order", "name").values("id", "name", "slug"))
    return JsonResponse({"items": product_data, "categories": categories}, json_dumps_params={"ensure_ascii": False})


def admin_product_create(request):
    name = request.POST.get("name", "").strip()
    brand = request.POST.get("brand", "").strip()
    model = request.POST.get("model", "").strip()
    article = request.POST.get("article", "").strip()
    description = request.POST.get("description", "").strip()
    raw_category = request.POST.get("category_id", "").strip()
    raw_price = request.POST.get("price", "").strip()
    raw_old_price = request.POST.get("old_price", "").strip()
    raw_stock = request.POST.get("stock_quantity", "").strip()
    upload = request.FILES.get("image")

    if not name or len(name) > 220:
        return JsonResponse({"error": "Вкажіть назву товару (до 220 символів)"}, status=400)
    if not brand or len(brand) > 100:
        return JsonResponse({"error": "Вкажіть бренд товару (до 100 символів)"}, status=400)
    if len(model) > 120 or not article or len(article) > 80:
        return JsonResponse({"error": "Перевірте модель та артикул товару"}, status=400)
    try:
        category_id = int(raw_category)
        stock_quantity = int(raw_stock)
        price = Decimal(raw_price)
        old_price = Decimal(raw_old_price) if raw_old_price else None
    except (TypeError, ValueError, ArithmeticError):
        return JsonResponse({"error": "Перевірте категорію, ціну та кількість"}, status=400)

    category = Categories.objects.filter(id=category_id, is_active=True).first()
    if category is None:
        return JsonResponse({"error": "Оберіть наявну категорію"}, status=400)
    if stock_quantity < 0 or stock_quantity > 1_000_000:
        return JsonResponse({"error": "Кількість має бути від 0 до 1 000 000"}, status=400)
    for value, label in ((price, "Ціна"), (old_price, "Стара ціна")):
        if value is not None and (not value.is_finite() or value < 0 or value > Decimal("9999999999.99") or value.as_tuple().exponent < -2):
            return JsonResponse({"error": f"{label}: введіть коректну суму до 2 знаків після коми"}, status=400)
    if price <= 0:
        return JsonResponse({"error": "Ціна має бути більшою за нуль"}, status=400)
    if old_price is not None and old_price < price:
        return JsonResponse(
            {"error": "Стара ціна має бути не меншою за поточну ціну"},
            status=400,
        )
    if Products.objects.filter(article=article).exists():
        return JsonResponse({"error": "Такий артикул уже є в базі"}, status=409)
    if not upload:
        return JsonResponse({"error": "Додайте фото товару"}, status=400)
    if upload.size > 8 * 1024 * 1024:
        return JsonResponse({"error": "Фото має бути не більшим за 8 МБ"}, status=400)

    extension = Path(upload.name).suffix.lower()
    allowed_types = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}
    if extension not in allowed_types or (upload.content_type and upload.content_type != allowed_types.get(extension)):
        return JsonResponse({"error": "Дозволені формати фото: JPG, PNG або WebP"}, status=400)

    filename = f"{uuid.uuid4().hex}{extension}"
    relative_image_url = f"img/products/{filename}"
    image_directory = Path(settings.BASE_DIR).parent / "public" / "img" / "products"
    image_directory.mkdir(parents=True, exist_ok=True)
    image_path = image_directory / filename
    try:
        with image_path.open("wb") as destination:
            for chunk in upload.chunks():
                destination.write(chunk)
        now = timezone.now()
        max_sort_order = Products.objects.order_by("-sort_order").values_list("sort_order", flat=True).first() or 0
        with transaction.atomic():
            product = Products.objects.create(
                category=category,
                name=name,
                brand=brand,
                model=model or None,
                article=article,
                description=description or None,
                price=price,
                old_price=old_price,
                stock_quantity=stock_quantity,
                sort_order=min(max_sort_order + 1, 65535),
                is_active=True,
                created_at=now,
                updated_at=now,
            )
            ProductImages.objects.create(
                product=product,
                image_url=relative_image_url,
                alt_text=name[:220],
                sort_order=0,
                is_main=True,
            )
    except IntegrityError:
        image_path.unlink(missing_ok=True)
        logger.exception("MySQL відхилив дані нового товару")
        return JsonResponse(
            {"error": "База відхилила товар. Перевірте артикул і ціни: стара ціна має бути не меншою за поточну"},
            status=400,
        )
    except Exception:
        image_path.unlink(missing_ok=True)
        logger.exception("Не вдалося створити товар в адмін-панелі")
        return JsonResponse({"error": "Не вдалося зберегти товар. Перевірте дані та спробуйте ще раз"}, status=400)

    return JsonResponse({"message": "Товар створено", "id": product.id, "image_url": relative_image_url}, status=201)


@csrf_exempt
@require_http_methods(["PATCH", "POST", "DELETE"])
def admin_product_update(request, product_id):
    _, error = admin_authorized(request)
    if error:
        return error
    product = Products.objects.filter(id=product_id).first()
    if product is None:
        return JsonResponse({"error": "Товар не знайдено"}, status=404)

    if request.method == "DELETE":
        image_urls = list(ProductImages.objects.filter(product_id=product.id).values_list("image_url", flat=True))
        try:
            with transaction.atomic():
                product.delete()
        except Exception:
            logger.exception("Не вдалося видалити товар з адмін-панелі")
            return JsonResponse({"error": "Не вдалося видалити товар. Перевірте зв'язки в базі даних"}, status=409)

        upload_dir = (Path(settings.BASE_DIR).parent / "public" / "img" / "products").resolve()
        for image_url in image_urls:
            if not image_url.startswith("img/products/"):
                continue
            image_path = (upload_dir / image_url.removeprefix("img/products/")).resolve()
            if upload_dir in image_path.parents and image_path.is_file():
                try:
                    image_path.unlink()
                except OSError:
                    logger.exception("Не вдалося видалити файл фото товару %s", image_path)
        return JsonResponse({"message": "Товар видалено"})

    if request.method == "POST":
        name = request.POST.get("name", "").strip()
        brand = request.POST.get("brand", "").strip()
        model = request.POST.get("model", "").strip()
        article = request.POST.get("article", "").strip()
        description = request.POST.get("description", "").strip()
        upload = request.FILES.get("image")

        try:
            category_id = int(request.POST.get("category_id", ""))
            stock_quantity = int(request.POST.get("stock_quantity", ""))
            price = Decimal(request.POST.get("price", ""))
            raw_old_price = request.POST.get("old_price", "").strip()
            old_price = Decimal(raw_old_price) if raw_old_price else None
        except (TypeError, ValueError, ArithmeticError):
            return JsonResponse({"error": "Перевірте категорію, ціну та кількість"}, status=400)

        if not name or len(name) > 220:
            return JsonResponse({"error": "Вкажіть назву товару (до 220 символів)"}, status=400)
        if not brand or len(brand) > 100:
            return JsonResponse({"error": "Вкажіть бренд товару (до 100 символів)"}, status=400)
        if len(model) > 120 or not article or len(article) > 80:
            return JsonResponse({"error": "Перевірте модель та артикул товару"}, status=400)
        category = Categories.objects.filter(id=category_id, is_active=True).first()
        if category is None:
            return JsonResponse({"error": "Оберіть наявну категорію"}, status=400)
        if stock_quantity < 0 or stock_quantity > 1_000_000:
            return JsonResponse({"error": "Кількість має бути від 0 до 1 000 000"}, status=400)
        for value, label in ((price, "Ціна"), (old_price, "Стара ціна")):
            if value is not None and (not value.is_finite() or value < 0 or value > Decimal("9999999999.99") or value.as_tuple().exponent < -2):
                return JsonResponse({"error": f"{label}: введіть коректну суму до 2 знаків після коми"}, status=400)
        if price <= 0:
            return JsonResponse({"error": "Ціна має бути більшою за нуль"}, status=400)
        if old_price is not None and old_price < price:
            return JsonResponse({"error": "Стара ціна має бути не меншою за поточну ціну"}, status=400)
        if Products.objects.filter(article=article).exclude(id=product.id).exists():
            return JsonResponse({"error": "Такий артикул уже є в базі"}, status=409)

        new_image_path = None
        old_image_url = None
        if upload:
            if upload.size > 8 * 1024 * 1024:
                return JsonResponse({"error": "Фото має бути не більшим за 8 МБ"}, status=400)
            extension = Path(upload.name).suffix.lower()
            allowed_types = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}
            if extension not in allowed_types or (upload.content_type and upload.content_type != allowed_types.get(extension)):
                return JsonResponse({"error": "Дозволені формати фото: JPG, PNG або WebP"}, status=400)
            filename = f"{uuid.uuid4().hex}{extension}"
            relative_image_url = f"img/products/{filename}"
            image_directory = Path(settings.BASE_DIR).parent / "public" / "img" / "products"
            image_directory.mkdir(parents=True, exist_ok=True)
            new_image_path = image_directory / filename
            try:
                with new_image_path.open("wb") as destination:
                    for chunk in upload.chunks():
                        destination.write(chunk)
            except OSError:
                new_image_path.unlink(missing_ok=True)
                return JsonResponse({"error": "Не вдалося зберегти фото товару"}, status=400)
            main_image = ProductImages.objects.filter(product=product, is_main=True).order_by("sort_order", "id").first()
            old_image_url = main_image.image_url if main_image else None
        else:
            relative_image_url = None
            main_image = None

        now = timezone.now()
        try:
            with transaction.atomic():
                product.category = category
                product.name = name
                product.brand = brand
                product.model = model or None
                product.article = article
                product.description = description or None
                product.price = price
                product.old_price = old_price
                product.stock_quantity = stock_quantity
                product.updated_at = now
                product.save(update_fields=[
                    "category", "name", "brand", "model", "article", "description",
                    "price", "old_price", "stock_quantity", "updated_at",
                ])
                if upload:
                    if main_image:
                        main_image.image_url = relative_image_url
                        main_image.alt_text = name[:220]
                        main_image.sort_order = 0
                        main_image.save(update_fields=["image_url", "alt_text", "sort_order"])
                    else:
                        ProductImages.objects.create(
                            product=product,
                            image_url=relative_image_url,
                            alt_text=name[:220],
                            sort_order=0,
                            is_main=True,
                        )
        except IntegrityError:
            if new_image_path:
                new_image_path.unlink(missing_ok=True)
            return JsonResponse({"error": "База відхилила зміни. Перевірте артикул і ціни"}, status=400)
        except Exception:
            if new_image_path:
                new_image_path.unlink(missing_ok=True)
            logger.exception("Не вдалося оновити товар в адмін-панелі")
            return JsonResponse({"error": "Не вдалося зберегти зміни товару"}, status=400)

        if upload and old_image_url and old_image_url.startswith("img/products/"):
            upload_dir = (Path(settings.BASE_DIR).parent / "public" / "img" / "products").resolve()
            old_image_path = (upload_dir / old_image_url.removeprefix("img/products/")).resolve()
            if upload_dir in old_image_path.parents and old_image_path.is_file():
                try:
                    old_image_path.unlink()
                except OSError:
                    logger.exception("Не вдалося видалити старе фото товару %s", old_image_path)
        return JsonResponse({"message": "Товар оновлено", "image_url": relative_image_url if upload else None})

    try:
        data = json.loads(request.body or "{}")
    except (TypeError, ValueError):
        return JsonResponse({"error": "Некоректний JSON"}, status=400)
    if not isinstance(data, dict) or "stock_quantity" not in data:
        return JsonResponse({"error": "Передайте кількість товару"}, status=400)
    raw_quantity = data["stock_quantity"]
    try:
        stock_quantity = int(raw_quantity)
    except (TypeError, ValueError):
        return JsonResponse({"error": "Кількість має бути цілим числом"}, status=400)
    if isinstance(raw_quantity, bool) or (isinstance(raw_quantity, float) and raw_quantity != stock_quantity):
        return JsonResponse({"error": "Кількість має бути цілим числом"}, status=400)
    if stock_quantity < 0 or stock_quantity > 1_000_000:
        return JsonResponse({"error": "Кількість має бути від 0 до 1 000 000"}, status=400)
    product.stock_quantity = stock_quantity
    product.updated_at = timezone.now()
    product.save(update_fields=["stock_quantity", "updated_at"])
    return JsonResponse({"message": "Залишок товару оновлено", "stock_quantity": product.stock_quantity})


@csrf_exempt
@require_POST
def google_login(request):
    header = request.headers.get("Authorization", "")
    if not header.startswith("Bearer "):
        return JsonResponse({"error": "Передай Firebase ID-токен"}, status=401)

    id_token = header.removeprefix("Bearer ").strip()

    try:
        app = firebase_admin.get_app()
    except ValueError:
        key_path = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS")
        if not key_path:
            return JsonResponse(
                {"error": "Firebase Admin SDK поки не налаштований"},
                status=503,
            )
        try:
            app = firebase_admin.initialize_app(
                credentials.Certificate(key_path)
            )
        except Exception:
            return JsonResponse(
                {"error": "не вдалося загрузити ключ Firebase Admin SDK"},
                status=503,
            )

    try:
        claims = firebase_auth.verify_id_token(id_token, app=app)
    except Exception as exc:
        print("Firebase token verification failed:", type(exc).__name__, str(exc), flush=True)
        return JsonResponse({"error": "Firebase token verification failed"}, status=401)

    uid = claims.get("uid")
    email = claims.get("email")
    if not uid or not email:
        return JsonResponse({"error": "В токені нема UID или email"}, status=401)

    if Users.objects.filter(email=email).exclude(firebase_uid=uid).exists():
        return JsonResponse(
            {"error": "Этот email вже прив'язаний до аккаунту"},
            status=409,
        )

    name = claims.get("name", "").strip()
    name_parts = name.split(maxsplit=1)
    now = timezone.now()

    user, created = Users.objects.get_or_create(
        firebase_uid=uid,
        defaults={
            "role_id": 1,
            "email": email,
            "display_name": name or None,
            "first_name": name_parts[0] if name_parts else None,
            "last_name": name_parts[1] if len(name_parts) > 1 else None,
            "is_blocked": False,
            "created_at": now,
            "updated_at": now,
        },
    )

    if user.is_blocked:
        return JsonResponse({"error": "Аккаунт заблоковано"}, status=403)

    if not created:
        user.email = email
        user.display_name = name or None
        user.first_name = name_parts[0] if name_parts else None
        user.last_name = name_parts[1] if len(name_parts) > 1 else None
        user.updated_at = now
        user.save(
            update_fields=[
                "email",
                "display_name",
                "first_name",
                "last_name",
                "updated_at",
            ]
        )

    return JsonResponse({
        "id": user.id,
        "firebase_uid": user.firebase_uid,
        "email": user.email,
        "name": user.display_name,
        "role": user.role.name,
        "created": created,
    })

def get_user_from_firebase_request(request):
    header = request.headers.get("Authorization", "")

    if not header.startswith("Bearer "):
        return None, JsonResponse({"error": "Увійдіть в акаунт, щоб переглянути кошик"}, status=401)

    id_token = header.removeprefix("Bearer ").strip()

    try:
        app = firebase_admin.get_app()
    except ValueError:
        key_path = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS")
        if not key_path:
            return None, JsonResponse(
                {"error": "Firebase Admin SDK ще не налаштовано"},
                status=503,
            )

        try:
            app = firebase_admin.initialize_app(
                credentials.Certificate(key_path)
            )
        except Exception:
            return None, JsonResponse(
                {"error": "Не вдалося завантажити ключ Firebase"},
                status=503,
            )

    try:
        claims = firebase_auth.verify_id_token(id_token, app=app)
    except Exception:
        return None, JsonResponse(
            {"error": "Firebase-токен недійсний"},
            status=401,
        )

    uid = claims.get("uid")
    user = Users.objects.filter(
        firebase_uid=uid,
        is_blocked=False,
    ).first()

    if user is None:
        return None, JsonResponse(
            {"error": "Користувача не знайдено. Увійдіть через Google ще раз"},
            status=401,
        )

    return user, None


@csrf_exempt
@require_GET
def favorites_list(request):
    user, error = get_user_from_firebase_request(request)
    if error:
        return error

    favorites = list(
        Favorites.objects.filter(user=user, product__is_active=True)
        .select_related("product", "product__category")
        .order_by("-created_at")
    )
    product_ids = [favorite.product_id for favorite in favorites]
    image_rows = ProductImages.objects.filter(
        product_id__in=product_ids,
        is_main=True,
    ).order_by("sort_order", "id").values("product_id", "image_url")
    images = {}
    for image in image_rows:
        images.setdefault(image["product_id"], image["image_url"])

    return JsonResponse({
        "items": [
            {
                "product_id": favorite.product_id,
                "category_slug": favorite.product.category.slug,
                "name": favorite.product.name,
                "price": str(favorite.product.price),
                "old_price": str(favorite.product.old_price) if favorite.product.old_price is not None else None,
                "stock_quantity": favorite.product.stock_quantity,
                "image_url": images.get(favorite.product_id),
            }
            for favorite in favorites
        ],
    }, json_dumps_params={"ensure_ascii": False})


@csrf_exempt
@require_GET
def user_orders(request):
    user, error = get_user_from_firebase_request(request)
    if error:
        return error

    orders = list(Orders.objects.filter(user=user).order_by("-created_at", "-id"))
    order_ids = [order.id for order in orders]
    order_items = list(
        OrderItems.objects.filter(order_id__in=order_ids)
        .select_related("product")
        .order_by("id")
    )

    product_ids = [item.product_id for item in order_items if item.product_id]
    image_rows = ProductImages.objects.filter(
        product_id__in=product_ids,
        is_main=True,
    ).order_by("sort_order", "id").values("product_id", "image_url")
    images = {}
    for image in image_rows:
        images.setdefault(image["product_id"], image["image_url"])

    items_by_order = {}
    for item in order_items:
        items_by_order.setdefault(item.order_id, []).append({
            "product_id": item.product_id,
            "name": item.product_name,
            "article": item.product_article,
            "quantity": item.quantity,
            "unit_price": str(item.unit_price),
            "line_total": str(item.line_total),
            "image_url": images.get(item.product_id),
        })

    return JsonResponse({
        "items": [
            {
                "id": order.id,
                "order_number": order.order_number,
                "status": order.status,
                "subtotal": str(order.subtotal),
                "delivery_cost": str(order.delivery_cost),
                "total_amount": str(order.total_amount),
                "delivery_method": order.delivery_method,
                "payment_method": order.payment_method,
                "recipient_name": order.recipient_name,
                "delivery_address": order.delivery_address,
                "created_at": order.created_at.isoformat(),
                "products": items_by_order.get(order.id, []),
            }
            for order in orders
        ],
    }, json_dumps_params={"ensure_ascii": False})


@csrf_exempt
@require_POST
def favorites_add(request):
    user, error = get_user_from_firebase_request(request)
    if error:
        return error

    try:
        data = json.loads(request.body or "{}")
        product_id = int(data["product_id"])
    except (KeyError, TypeError, ValueError, json.JSONDecodeError):
        return JsonResponse({"error": "Передайте ID товару"}, status=400)

    product = Products.objects.filter(id=product_id, is_active=True).first()
    if product is None:
        return JsonResponse({"error": "Товар не знайдено"}, status=404)

    favorite, created = Favorites.objects.get_or_create(
        user=user,
        product=product,
        defaults={"created_at": timezone.now()},
    )
    return JsonResponse(
        {"message": "Товар додано до обраного", "product_id": product.id},
        status=201 if created else 200,
    )


@csrf_exempt
@require_http_methods(["DELETE"])
def favorites_remove(request, product_id):
    user, error = get_user_from_firebase_request(request)
    if error:
        return error

    Favorites.objects.filter(user=user, product_id=product_id).delete()
    return JsonResponse({"message": "Товар видалено з обраного"})


@csrf_exempt
@require_http_methods(["DELETE"])
def favorites_clear(request):
    user, error = get_user_from_firebase_request(request)
    if error:
        return error

    Favorites.objects.filter(user=user).delete()
    return JsonResponse({"message": "Обране очищено"})

@csrf_exempt
@require_GET
def cart_detail(request):
    user, error = get_user_from_firebase_request(request)
    if error:
        return error

    now = timezone.now()
    cart, _ = Carts.objects.get_or_create(
        user=user,
        defaults={
            "created_at": now,
            "updated_at": now,
        },
    )

    cart_items = (
        CartItems.objects
        .filter(cart=cart)
        .select_related("product")
        .order_by("added_at")
    )

    product_ids = [item.product_id for item in cart_items]
    image_rows = ProductImages.objects.filter(
        product_id__in=product_ids,
        is_main=True,
    ).order_by("sort_order", "id").values("product_id", "image_url")

    images = {}
    for image in image_rows:
        images.setdefault(image["product_id"], image["image_url"])

    items = []
    total_count = 0
    total_amount = 0

    for item in cart_items:
        product = item.product
        total_count += item.quantity
        total_amount += product.price * item.quantity

        items.append({
            "product_id": product.id,
            "name": product.name,
            "brand": product.brand,
            "article": product.article,
            "price": str(product.price),
            "old_price": str(product.old_price) if product.old_price is not None else None,
            "quantity": item.quantity,
            "stock_quantity": product.stock_quantity,
            "image_url": images.get(product.id),
        })

    return JsonResponse({
        "items": items,
        "total_count": total_count,
        "total_amount": str(total_amount),
    })
@csrf_exempt
@require_POST
def cart_add_item(request):
    user, error = get_user_from_firebase_request(request)
    if error:
        return error

    try:
        data = json.loads(request.body or "{}")
        product_id = int(data["product_id"])
        quantity = int(data.get("quantity", 1))
    except (KeyError, TypeError, ValueError):
        return JsonResponse(
            {"error": "Передайте ID товару та його кількість"},
            status=400,
        )

    if product_id < 1 or quantity < 1 or quantity > 99:
        return JsonResponse(
            {"error": "Перевірте ID товару та кількість"},
            status=400,
        )

    with transaction.atomic():
        product = Products.objects.select_for_update().filter(
            id=product_id,
            is_active=True,
        ).first()

        if product is None:
            return JsonResponse({"error": "Товар не знайдено"}, status=404)

        if product.stock_quantity < 1:
            return JsonResponse(
                {"error": "Товару немає в наявності"},
                status=409,
            )

        now = timezone.now()
        cart, _ = Carts.objects.get_or_create(
            user=user,
            defaults={"created_at": now, "updated_at": now},
        )

        cart_item = CartItems.objects.select_for_update().filter(
            cart=cart,
            product=product,
        ).first()
        new_quantity = quantity + (cart_item.quantity if cart_item else 0)
        if new_quantity > product.stock_quantity:
            return JsonResponse(
                {"error": "На складі немає такої кількості товару"},
                status=409,
            )

        if cart_item:
            cart_item.quantity = new_quantity
            cart_item.save(update_fields=["quantity"])
        else:
            CartItems.objects.create(
                cart=cart,
                product=product,
                quantity=new_quantity,
                added_at=now,
            )

        cart.updated_at = now
        cart.save(update_fields=["updated_at"])

    return JsonResponse(
        {
            "message": "Товар додано до кошика",
            "product_id": product.id,
            "quantity": new_quantity,
        },
        status=201,
    )
@csrf_exempt
@require_http_methods(["DELETE"])
def cart_remove_item(request, product_id):
    user, error = get_user_from_firebase_request(request)
    if error:
        return error

    cart = Carts.objects.filter(user=user).first()
    if cart is None:
        return JsonResponse({"error": "Кошик не знайдено"}, status=404)

    deleted, _ = CartItems.objects.filter(
        cart=cart,
        product_id=product_id,
    ).delete()

    if deleted == 0:
        return JsonResponse({"error": "Товар у кошику не знайдено"}, status=404)

    cart.updated_at = timezone.now()
    cart.save(update_fields=["updated_at"])

    return JsonResponse({"message": "Товар видалено з кошика"})

@csrf_exempt
@require_http_methods(["PATCH"])
def cart_update_item(request, product_id):
    user, error = get_user_from_firebase_request(request)
    if error:
        return error

    try:
        data = json.loads(request.body or "{}")
        quantity = int(data["quantity"])
    except (KeyError, TypeError, ValueError):
        return JsonResponse({"error": "Передайте коректну кількість товару"}, status=400)

    if quantity < 1 or quantity > 99:
        return JsonResponse({"error": "Кількість має бути від 1 до 99"}, status=400)

    cart = Carts.objects.filter(user=user).first()
    if cart is None:
        return JsonResponse({"error": "Кошик не знайдено"}, status=404)

    with transaction.atomic():
        product = Products.objects.select_for_update().filter(
            id=product_id,
            is_active=True,
        ).first()
        if product is None:
            return JsonResponse({"error": "Товар не знайдено"}, status=404)

        cart_item = CartItems.objects.select_for_update().filter(
            cart=cart,
            product_id=product_id,
        ).first()
        if cart_item is None:
            return JsonResponse({"error": "Товар у кошику не знайдено"}, status=404)

                                                                                  
                                                             
        if quantity > cart_item.quantity and quantity > product.stock_quantity:
            return JsonResponse(
                {"error": "На складі немає такої кількості товару"},
                status=409,
            )

        now = timezone.now()

        cart_item.quantity = quantity
        cart_item.save(update_fields=["quantity"])
        cart.updated_at = now
        cart.save(update_fields=["updated_at"])

    return JsonResponse({"message": "Кількість товару оновлено", "quantity": quantity})


@csrf_exempt
@require_http_methods(["DELETE"])
def cart_clear(request):
    user, error = get_user_from_firebase_request(request)
    if error:
        return error

    cart = Carts.objects.filter(user=user).first()
    if cart is not None:
        CartItems.objects.filter(cart=cart).delete()
        cart.updated_at = timezone.now()
        cart.save(update_fields=["updated_at"])

    return JsonResponse({"message": "Кошик очищено"})


@csrf_exempt
@require_POST
def create_order(request):
    user, error = get_user_from_firebase_request(request)
    if error:
        return error

    try:
        data = json.loads(request.body or "{}")
    except (TypeError, ValueError):
        return JsonResponse({"error": "Некоректний JSON"}, status=400)

    if not isinstance(data, dict):
        return JsonResponse({"error": "Очікуються дані замовлення"}, status=400)

    delivery_method = data.get("delivery_method", "").strip()
    payment_method = data.get("payment_method", "").strip()
    recipient_name = data.get("recipient_name", "").strip()
    recipient_phone = data.get("recipient_phone", "").strip()
    delivery_address = data.get("delivery_address", "").strip()
    customer_note = data.get("customer_note", "").strip() or None

    allowed_delivery = {"Кур’єр", "Відділення", "Самовивіз"}
    allowed_payment = {"Під час отримання", "Демонстраційна онлайн-оплата"}

    if delivery_method not in allowed_delivery:
        return JsonResponse({"error": "Оберіть спосіб доставки зі списку"}, status=400)
    if payment_method not in allowed_payment:
        return JsonResponse({"error": "Оберіть спосіб оплати зі списку"}, status=400)
    if not recipient_name or len(recipient_name) > 150:
        return JsonResponse({"error": "Вкажіть ім’я отримувача (до 150 символів)"}, status=400)
    if not recipient_phone or len(recipient_phone) > 30:
        return JsonResponse({"error": "Вкажіть коректний телефон отримувача"}, status=400)
    if not delivery_address or len(delivery_address) > 500:
        return JsonResponse({"error": "Вкажіть адресу або місце отримання"}, status=400)
    if customer_note and len(customer_note) > 1000:
        return JsonResponse({"error": "Примітка має містити до 1000 символів"}, status=400)

    cart = Carts.objects.filter(user=user).first()
    if cart is None:
        return JsonResponse({"error": "Кошик порожній"}, status=400)

    now = timezone.now()
    with transaction.atomic():
        cart_items = list(
            CartItems.objects.filter(cart=cart).order_by("added_at", "product_id")
        )
        if not cart_items:
            return JsonResponse({"error": "Кошик порожній"}, status=400)

        order_lines = []
        subtotal = Decimal("0.00")
        for cart_item in cart_items:
            product = Products.objects.select_for_update().filter(
                id=cart_item.product_id,
                is_active=True,
            ).first()
            if product is None:
                return JsonResponse(
                    {"error": f"Товар з ID {cart_item.product_id} більше недоступний"},
                    status=409,
                )
            if cart_item.quantity > product.stock_quantity:
                return JsonResponse(
                    {"error": f"Недостатньо товару «{product.name}» на складі"},
                    status=409,
                )
            line_total = product.price * cart_item.quantity
            subtotal += line_total
            order_lines.append((cart_item, product, line_total))

        delivery_cost = Decimal("0.00")
        order = Orders.objects.create(
            order_number=f"DR{uuid.uuid4().hex[:20].upper()}",
            user=user,
            status="Нове",
            subtotal=subtotal,
            delivery_cost=delivery_cost,
            total_amount=subtotal + delivery_cost,
            delivery_method=delivery_method,
            payment_method=payment_method,
            recipient_name=recipient_name,
            recipient_phone=recipient_phone,
            delivery_address=delivery_address,
            customer_note=customer_note,
            created_at=now,
            updated_at=now,
        )

        for cart_item, product, line_total in order_lines:
            OrderItems.objects.create(
                order=order,
                product=product,
                product_name=product.name,
                product_article=product.article,
                quantity=cart_item.quantity,
                unit_price=product.price,
                line_total=line_total,
            )
            product.stock_quantity -= cart_item.quantity
            product.save(update_fields=["stock_quantity"])

        CartItems.objects.filter(cart=cart).delete()
        cart.updated_at = now
        cart.save(update_fields=["updated_at"])

    email_sent = False
    if user.email:
        item_lines = [
            f"- {product.name} × {cart_item.quantity}: {line_total} ₴"
            for cart_item, product, line_total in order_lines
        ]
        email_body = "\n".join([
            f"Вітаємо, {recipient_name}!",
            "",
            f"Ваше замовлення {order.order_number} прийнято.",
            "",
            "Товари:",
            *item_lines,
            "",
            f"Сума: {order.total_amount} ₴",
            f"Доставка: {delivery_method} — {delivery_address}",
            f"Оплата: {payment_method}",
            "",
            "Дякуємо за замовлення!",
        ])
        try:
            email_sent = send_mail(
                subject=f"Підтвердження замовлення {order.order_number}",
                message=email_body,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=False,
            ) == 1
        except Exception:
            logger.exception("Не вдалося надіслати лист-підтвердження замовлення")

    return JsonResponse(
        {
            "message": "Замовлення оформлено",
            "order_id": order.id,
            "order_number": order.order_number,
            "status": order.status,
            "total_amount": str(order.total_amount),
            "email_sent": email_sent,
        },
        status=201,
    )
