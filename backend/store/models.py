                                                
                                                            
                             
                                                              
                                                                                             
                                                                                                        
                                                                                  
from django.db import models


class Roles(models.Model):
    id = models.SmallAutoField(primary_key=True)
    name = models.CharField(unique=True, max_length=30)

    class Meta:
        managed = False
        db_table = 'roles'


class Users(models.Model):
    id = models.BigAutoField(primary_key=True)
    firebase_uid = models.CharField(unique=True, max_length=128, blank=True, null=True)
    role = models.ForeignKey(Roles, models.DO_NOTHING)
    first_name = models.CharField(max_length=80, blank=True, null=True)
    last_name = models.CharField(max_length=80, blank=True, null=True)
    display_name = models.CharField(max_length=120, blank=True, null=True)
    email = models.CharField(unique=True, max_length=254, blank=True, null=True)
    phone = models.CharField(max_length=30, blank=True, null=True)
    is_blocked = models.IntegerField()
    created_at = models.DateTimeField()
    updated_at = models.DateTimeField()

    class Meta:
        managed = False
        db_table = 'users'


class Categories(models.Model):
    id = models.AutoField(primary_key=True)
    parent = models.ForeignKey('self', models.DO_NOTHING, blank=True, null=True)
    name = models.CharField(max_length=120)
    slug = models.CharField(unique=True, max_length=140)
    description = models.TextField(blank=True, null=True)
    image_url = models.CharField(max_length=500, blank=True, null=True)
    sort_order = models.PositiveSmallIntegerField()
    is_active = models.IntegerField()

    class Meta:
        managed = False
        db_table = 'categories'


class Products(models.Model):
    id = models.BigAutoField(primary_key=True)
    category = models.ForeignKey(Categories, models.DO_NOTHING)
    name = models.CharField(max_length=220)
    brand = models.CharField(max_length=100)
    model = models.CharField(max_length=120, blank=True, null=True)
    article = models.CharField(unique=True, max_length=80)
    description = models.TextField(blank=True, null=True)
    price = models.DecimalField(max_digits=12, decimal_places=2)
    old_price = models.DecimalField(max_digits=12, decimal_places=2, blank=True, null=True)
    stock_quantity = models.PositiveIntegerField()
    sort_order = models.PositiveSmallIntegerField(default=0)
    is_active = models.IntegerField()
    created_at = models.DateTimeField()
    updated_at = models.DateTimeField()

    class Meta:
        managed = False
        db_table = 'products'


class ProductImages(models.Model):
    id = models.BigAutoField(primary_key=True)
    product = models.ForeignKey(Products, models.DO_NOTHING)
    image_url = models.CharField(max_length=700)
    alt_text = models.CharField(max_length=220, blank=True, null=True)
    sort_order = models.PositiveSmallIntegerField()
    is_main = models.IntegerField()

    class Meta:
        managed = False
        db_table = 'product_images'


class ProductAttributes(models.Model):
    id = models.BigAutoField(primary_key=True)
    product = models.ForeignKey(Products, models.DO_NOTHING)
    name = models.CharField(max_length=120)
    value = models.CharField(max_length=300)
    unit = models.CharField(max_length=40, blank=True, null=True)
    sort_order = models.PositiveSmallIntegerField()

    class Meta:
        managed = False
        db_table = 'product_attributes'


class Favorites(models.Model):
    pk = models.CompositePrimaryKey('user_id', 'product_id')
    user = models.ForeignKey(Users, models.DO_NOTHING)
    product = models.ForeignKey(Products, models.DO_NOTHING)
    created_at = models.DateTimeField()

    class Meta:
        managed = False
        db_table = 'favorites'


class Carts(models.Model):
    id = models.BigAutoField(primary_key=True)
    user = models.OneToOneField(Users, models.DO_NOTHING, blank=True, null=True)
    session_key = models.CharField(unique=True, max_length=64, blank=True, null=True)
    created_at = models.DateTimeField()
    updated_at = models.DateTimeField()

    class Meta:
        managed = False
        db_table = 'carts'


class CartItems(models.Model):
    pk = models.CompositePrimaryKey('cart_id', 'product_id')
    cart = models.ForeignKey(Carts, models.DO_NOTHING)
    product = models.ForeignKey(Products, models.DO_NOTHING)
    quantity = models.PositiveIntegerField()
    added_at = models.DateTimeField()

    class Meta:
        managed = False
        db_table = 'cart_items'


class Orders(models.Model):
    id = models.BigAutoField(primary_key=True)
    order_number = models.CharField(unique=True, max_length=30)
    user = models.ForeignKey(Users, models.DO_NOTHING)
    status = models.CharField(max_length=12)
    subtotal = models.DecimalField(max_digits=12, decimal_places=2)
    delivery_cost = models.DecimalField(max_digits=12, decimal_places=2)
    total_amount = models.DecimalField(max_digits=12, decimal_places=2)
    delivery_method = models.CharField(max_length=10)
    payment_method = models.CharField(max_length=28)
    recipient_name = models.CharField(max_length=150)
    recipient_phone = models.CharField(max_length=30)
    delivery_address = models.CharField(max_length=500)
    customer_note = models.CharField(max_length=1000, blank=True, null=True)
    created_at = models.DateTimeField()
    updated_at = models.DateTimeField()

    class Meta:
        managed = False
        db_table = 'orders'


class AdminArchivedOrders(models.Model):
    order_id = models.BigIntegerField(primary_key=True)
    archived_at = models.DateTimeField()

    class Meta:
        managed = False
        db_table = 'admin_archived_orders'


class OrderItems(models.Model):
    id = models.BigAutoField(primary_key=True)
    order = models.ForeignKey(Orders, models.DO_NOTHING)
    product = models.ForeignKey(Products, models.DO_NOTHING, blank=True, null=True)
    product_name = models.CharField(max_length=220)
    product_article = models.CharField(max_length=80)
    quantity = models.PositiveIntegerField()
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)
    line_total = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        managed = False
        db_table = 'order_items'
