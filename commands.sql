USE comfy_shop;

-- ПЕРЕГЛЯНУТИ КОРИСТУВАЧІВ ТА ЇХНІ РОЛІ
SELECT
    u.id,
    u.email,
    u.display_name,
    r.name AS role,
    u.is_blocked,
    u.created_at
FROM users AS u
LEFT JOIN roles AS r ON r.id = u.role_id
ORDER BY u.id;

-- ПЕРЕГЛЯНУТИ ДОСТУПНІ РОЛІ
SELECT id, name
FROM roles
ORDER BY id;

-- НАДАТИ КОРИСТУВАЧУ РОЛЬ ЗА EMAIL
-- Заміни email на потрібний. Запускай цей запит окремо, лише коли це необхідно.
UPDATE users
SET role_id = (SELECT id FROM roles WHERE name = 'admin')
WHERE email = 'встав-email-сюди';

-- ПЕРЕГЛЯНУТИ ТОВАРИ ТА ЇХНІ ЗАЛИШКИ
SELECT id, name, article, price, stock_quantity, is_active
FROM products
ORDER BY id;

-- ЗНАЙТИ ТОВАР ЗА НАЗВОЮ АБО АРТИКУЛОМ
SELECT id, name, article, stock_quantity
FROM products
WHERE name LIKE '%Acer%'
   OR article = 'DEMO-LAP-01';

-- ВСТАНОВИТИ ЗАЛИШОК ТОВАРУ ЗА АРТИКУЛОМ
-- Заміни артикул і кількість. Наприклад, цей запит встановить залишок 20 штук.
UPDATE products
SET stock_quantity = 20
WHERE article = 'DEMO-LAP-01';

-- ПЕРЕГЛЯНУТИ КОШИКИ ТА КІЛЬКІСТЬ ТОВАРІВ У НИХ
SELECT
    c.id AS cart_id,
    c.user_id,
    u.email,
    p.name AS product,
    ci.quantity
FROM carts AS c
JOIN users AS u ON u.id = c.user_id
JOIN cart_items AS ci ON ci.cart_id = c.id
JOIN products AS p ON p.id = ci.product_id
ORDER BY c.id, p.name;

-- ПЕРЕГЛЯНУТИ ЗАМОВЛЕННЯ
SELECT * FROM orders ORDER BY id DESC;

-- ПЕРЕГЛЯНУТИ ТОВАРИ В ЗАМОВЛЕННЯХ
SELECT * FROM order_items ORDER BY order_id DESC;