USE comfy_shop;

-- Демо-товари з головної сторінки. Початковий залишок — 5 шт. його можна змінити в адмінці.
DROP TEMPORARY TABLE IF EXISTS drit_home_seed;
CREATE TEMPORARY TABLE drit_home_seed (
  article VARCHAR(80) NOT NULL PRIMARY KEY,
  category_slug VARCHAR(140) NOT NULL,
  name VARCHAR(220) NOT NULL,
  brand VARCHAR(100) NOT NULL,
  model VARCHAR(120) NULL,
  price DECIMAL(12,2) NOT NULL,
  old_price DECIMAL(12,2) NULL,
  image_url VARCHAR(700) NOT NULL
);

INSERT INTO drit_home_seed
  (article, category_slug, name, brand, model, price, old_price, image_url)
VALUES
  ('DEMO-HOME-GAMEPAD-01', 'tv-multimedia', 'Геймпад PlayStation DualSense', 'Sony', 'DualSense', 2799.00, 3499.00, 'img/main/e3ba1eff-c422-4287-baf0-147e9a430000.png'),
  ('DEMO-HOME-TEFAL-POT-01', 'home-appliances', 'Каструля Tefal G7194656 Duetto+ 24 см', 'Tefal', 'G7194656', 1799.00, 2349.00, 'img/main/2e3a0be0-3968-4d84-a996-abfbd527fa61.png'),
  ('DEMO-HOME-ECOFLOW-01', 'home-appliances', 'Зарядна станція універсальна EcoFlow', 'EcoFlow', NULL, 52999.00, 58500.00, 'img/main/8721f9d3-8b6c-495c-a376-9579a2e676f3.png'),
  ('DEMO-HOME-IPHONE-01', 'smartphones', 'Смартфон Apple iPhone 18 Pro Max', 'Apple', 'iPhone 18 Pro Max', 84999.00, 89999.00, 'img/main/3bd30145-c0dd-46ad-86ac-b05677578b2d.png'),
  ('DEMO-HOME-WATCH-01', 'smartphones', 'Смарт-годинник Samsung Galaxy Watch', 'Samsung', 'Galaxy Watch', 16999.00, 18890.00, 'img/main/4d2be367-be16-46a2-a1f7-90f15dadd105.png'),
  ('DEMO-HOME-KRAUFF-PAN-01', 'home-appliances', 'Сковорода універсальна Krauff', 'Krauff', NULL, 479.00, 1130.00, 'img/main/a0bc53f4-b4c4-4a11-97da-1e3ea8af937e.png'),
  ('DEMO-HOME-JBL-TWS-01', 'audio-accessories', 'Навушники вкладиші бездротові JBL TWS', 'JBL', 'TWS', 3399.00, 3785.00, 'img/main/face7b1e-4bd0-44f8-8aea-459b46b1004e.png');

INSERT INTO products
  (category_id, name, brand, model, article, description, price, old_price,
   stock_quantity, sort_order, is_active, created_at, updated_at)
SELECT
  c.id, s.name, s.brand, s.model, s.article, NULL, s.price, s.old_price,
  5, 0, 1, NOW(), NOW()
FROM drit_home_seed s
JOIN categories c ON c.slug = s.category_slug AND c.is_active = 1
WHERE NOT EXISTS (
  SELECT 1
  FROM products p
  LEFT JOIN product_images pi ON pi.product_id = p.id
  WHERE p.article = s.article OR p.name = s.name OR pi.image_url = s.image_url
);

INSERT INTO product_images (product_id, image_url, alt_text, sort_order, is_main)
SELECT p.id, s.image_url, s.name, 0, 1
FROM drit_home_seed s
JOIN products p ON p.id = (
  SELECT p2.id
  FROM products p2
  LEFT JOIN product_images pi2 ON pi2.product_id = p2.id
  WHERE p2.article = s.article OR p2.name = s.name OR pi2.image_url = s.image_url
  ORDER BY (p2.article = s.article) DESC, (pi2.image_url = s.image_url) DESC, p2.id
  LIMIT 1
)
WHERE NOT EXISTS (
  SELECT 1 FROM product_images pi
  WHERE pi.product_id = p.id AND pi.is_main = 1
);

DROP TEMPORARY TABLE drit_home_seed;
