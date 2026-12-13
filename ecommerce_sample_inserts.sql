-- Sample data for the E-Commerce database
-- Safe to rerun for these named records.
-- Demo passwords:
--   alice@example.com: alice@123
--   admin@example.com: admin@123

INSERT INTO roles (name, slug, description)
VALUES
    ('Customer', 'customer', 'Can browse, purchase, and manage own orders'),
    ('Admin', 'admin', 'Can manage catalog, inventory, users, and orders')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO users (email, password_hash, first_name, last_name, phone, is_active)
VALUES
    (
        'alice@example.com',
        '$2b$10$QslGfGP3kxmuEXnUPrhntejX//YEQQF7OkPOIrsVJ4cIXy012UYEm',
        'Alice',
        'Customer',
        '+1-555-0101',
        TRUE
    ),
    (
        'admin@example.com',
        '$2b$10$ChimZIkrlXRN0FAcNQBRFu4nl.8E4mzX31jg6hdDdgFdboj8QxeQu',
        'Store',
        'Admin',
        '+1-555-0102',
        TRUE
    )
ON CONFLICT (email) DO UPDATE
SET password_hash = EXCLUDED.password_hash,
    first_name = EXCLUDED.first_name,
    last_name = EXCLUDED.last_name,
    phone = EXCLUDED.phone,
    is_active = EXCLUDED.is_active;

INSERT INTO user_roles (user_id, role_id)
SELECT u.user_id, r.role_id
FROM users u
JOIN roles r ON r.slug = 'customer'
WHERE u.email = 'alice@example.com'
ON CONFLICT (user_id, role_id) DO NOTHING;

INSERT INTO user_roles (user_id, role_id)
SELECT u.user_id, r.role_id
FROM users u
JOIN roles r ON r.slug = 'admin'
WHERE u.email = 'admin@example.com'
ON CONFLICT (user_id, role_id) DO NOTHING;

INSERT INTO categories (name, slug, description)
VALUES ('Electronics', 'electronics', 'Electronic devices and accessories')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, description)
VALUES ('Phones', 'phones', 'Mobile phones')
ON CONFLICT (slug) DO NOTHING;

UPDATE categories child
SET parent_category_id = parent.category_id
FROM categories parent
WHERE child.slug = 'phones'
  AND parent.slug = 'electronics';

INSERT INTO products (category_id, sku, name, slug, description, price)
SELECT category_id,
       'PHONE-128-BLK',
       'Example Smartphone',
       'example-smartphone',
       'A sample 128 GB smartphone.',
       499.99
FROM categories
WHERE slug = 'phones'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_images (product_id, image_url, alt_text, display_order, is_primary)
SELECT product_id,
       'https://example.com/images/example-smartphone-main.jpg',
       'Example Smartphone front view',
       0,
       TRUE
FROM products
WHERE slug = 'example-smartphone'
ON CONFLICT (product_id, display_order) DO UPDATE
SET image_url = EXCLUDED.image_url,
    alt_text = EXCLUDED.alt_text,
    is_primary = EXCLUDED.is_primary;

INSERT INTO inventory (product_id, quantity, reserved_quantity)
SELECT product_id, 50, 0
FROM products
WHERE slug = 'example-smartphone'
ON CONFLICT (product_id) DO UPDATE
SET quantity = EXCLUDED.quantity,
    reserved_quantity = EXCLUDED.reserved_quantity;

INSERT INTO addresses (
    user_id, label, recipient_name, phone, address_line1,
    address_line2, city, state_or_region, postal_code, country_code, is_default
)
SELECT user_id,
       'Home',
       'Alice Customer',
       '+1-555-0101',
       '123 Main Street',
       'Apt 4B',
       'New York',
       'NY',
       '10001',
       'US',
       TRUE
FROM users
WHERE email = 'alice@example.com'
  AND NOT EXISTS (
      SELECT 1
      FROM addresses existing
      WHERE existing.user_id = users.user_id
        AND existing.label = 'Home'
        AND existing.address_line1 = '123 Main Street'
  );

INSERT INTO carts (user_id)
SELECT user_id
FROM users
WHERE email = 'alice@example.com'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO cart_items (cart_id, product_id, quantity, unit_price)
SELECT c.cart_id, p.product_id, 1, p.price
FROM carts c
JOIN users u ON u.user_id = c.user_id
JOIN products p ON p.slug = 'example-smartphone'
WHERE u.email = 'alice@example.com'
ON CONFLICT (cart_id, product_id) DO UPDATE
SET quantity = EXCLUDED.quantity,
    unit_price = EXCLUDED.unit_price;

INSERT INTO orders (
    user_id, order_number, shipping_address_id, billing_address_id,
    status, currency, subtotal, shipping_fee, tax_amount,
    discount_amount, total_amount
)
SELECT u.user_id,
       'ORD-2026-0001',
       a.address_id,
       a.address_id,
       'PAID',
       'USD',
       499.99,
       10.00,
       40.80,
       0.00,
       550.79
FROM users u
JOIN addresses a ON a.user_id = u.user_id AND a.is_default = TRUE
WHERE u.email = 'alice@example.com'
ON CONFLICT (order_number) DO NOTHING;

INSERT INTO order_items (
    order_id, product_id, sku_snapshot, product_name_snapshot,
    unit_price, quantity, line_total
)
SELECT o.order_id,
       p.product_id,
       p.sku,
       p.name,
       p.price,
       1,
       p.price
FROM orders o
JOIN users u ON u.user_id = o.user_id
JOIN products p ON p.slug = 'example-smartphone'
WHERE o.order_number = 'ORD-2026-0001'
  AND u.email = 'alice@example.com'
  AND NOT EXISTS (
      SELECT 1
      FROM order_items existing
      WHERE existing.order_id = o.order_id
        AND existing.product_id = p.product_id
  );

INSERT INTO payments (
    order_id, provider, provider_payment_id, amount,
    currency, status, paid_at
)
SELECT order_id,
       'ExamplePay',
       'PAY-DEMO-0001',
       550.79,
       'USD',
       'CAPTURED',
       CURRENT_TIMESTAMP
FROM orders
WHERE order_number = 'ORD-2026-0001'
ON CONFLICT DO NOTHING;

INSERT INTO products (
    category_id,
    sku,
    name,
    slug,
    description,
    price,
    is_active
)
SELECT
    category_id,
    'NEW-PRODUCT-001',
    'Wireless Earbuds',
    'wireless-earbuds',
    'Premium wireless earbuds with noise reduction.',
    1500,
    TRUE
FROM categories
WHERE slug = 'electronics'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO inventory (product_id, quantity, reserved_quantity)
SELECT product_id, 25, 0
FROM products
WHERE sku = 'NEW-PRODUCT-001'
ON CONFLICT (product_id) DO UPDATE
SET quantity = EXCLUDED.quantity,
    reserved_quantity = EXCLUDED.reserved_quantity;
