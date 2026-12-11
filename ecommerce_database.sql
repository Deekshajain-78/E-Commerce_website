-- PostgreSQL schema for "E-CommerceDatabase"
-- Run while connected to that database:
-- \c "E-CommerceDatabase"

CREATE TABLE IF NOT EXISTS roles (
    role_id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name                 VARCHAR(50) NOT NULL,
    slug                 VARCHAR(50) NOT NULL,
    description          VARCHAR(255),
    created_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT roles_name_unique UNIQUE (name),
    CONSTRAINT roles_slug_unique UNIQUE (slug),
    CONSTRAINT roles_slug_check CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

CREATE TABLE IF NOT EXISTS users (
    user_id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email                VARCHAR(255) NOT NULL,
    password_hash        VARCHAR(255) NOT NULL,
    first_name           VARCHAR(100) NOT NULL,
    last_name            VARCHAR(100) NOT NULL,
    phone                VARCHAR(30),
    is_active            BOOLEAN NOT NULL DEFAULT TRUE,
    email_verified_at    TIMESTAMPTZ,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT users_email_unique UNIQUE (email),
    CONSTRAINT users_email_format_check CHECK (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

CREATE TABLE IF NOT EXISTS user_roles (
    user_id              BIGINT NOT NULL,
    role_id              BIGINT NOT NULL,
    assigned_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, role_id),
    CONSTRAINT user_roles_user_fk FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT user_roles_role_fk FOREIGN KEY (role_id)
        REFERENCES roles(role_id) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS categories (
    category_id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    parent_category_id   BIGINT,
    name                 VARCHAR(100) NOT NULL,
    slug                 VARCHAR(100) NOT NULL,
    description          TEXT,
    is_active            BOOLEAN NOT NULL DEFAULT TRUE,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT categories_slug_unique UNIQUE (slug),
    CONSTRAINT categories_parent_fk FOREIGN KEY (parent_category_id)
        REFERENCES categories(category_id) ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT categories_slug_check CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

CREATE TABLE IF NOT EXISTS products (
    product_id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_id          BIGINT,
    sku                  VARCHAR(100) NOT NULL,
    name                 VARCHAR(200) NOT NULL,
    slug                 VARCHAR(200) NOT NULL,
    description          TEXT,
    price                NUMERIC(12,2) NOT NULL,
    is_active            BOOLEAN NOT NULL DEFAULT TRUE,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT products_sku_unique UNIQUE (sku),
    CONSTRAINT products_slug_unique UNIQUE (slug),
    CONSTRAINT products_category_fk FOREIGN KEY (category_id)
        REFERENCES categories(category_id) ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT products_price_check CHECK (price >= 0),
    CONSTRAINT products_slug_check CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

CREATE TABLE IF NOT EXISTS product_images (
    image_id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id           BIGINT NOT NULL,
    image_url            VARCHAR(2048) NOT NULL,
    alt_text             VARCHAR(255),
    display_order        SMALLINT NOT NULL DEFAULT 0,
    is_primary           BOOLEAN NOT NULL DEFAULT FALSE,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT product_images_product_fk FOREIGN KEY (product_id)
        REFERENCES products(product_id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT product_images_order_unique UNIQUE (product_id, display_order),
    CONSTRAINT product_images_order_check CHECK (display_order >= 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS product_images_one_primary_per_product
    ON product_images(product_id)
    WHERE is_primary = TRUE;

CREATE TABLE IF NOT EXISTS carts (
    cart_id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id              BIGINT NOT NULL,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT carts_user_unique UNIQUE (user_id),
    CONSTRAINT carts_user_fk FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cart_items (
    cart_item_id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    cart_id              BIGINT NOT NULL,
    product_id           BIGINT NOT NULL,
    quantity             INTEGER NOT NULL,
    unit_price           NUMERIC(12,2) NOT NULL,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT cart_items_cart_product_unique UNIQUE (cart_id, product_id),
    CONSTRAINT cart_items_cart_fk FOREIGN KEY (cart_id)
        REFERENCES carts(cart_id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT cart_items_product_fk FOREIGN KEY (product_id)
        REFERENCES products(product_id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT cart_items_quantity_check CHECK (quantity > 0),
    CONSTRAINT cart_items_unit_price_check CHECK (unit_price >= 0)
);

CREATE TABLE IF NOT EXISTS addresses (
    address_id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id              BIGINT NOT NULL,
    label                VARCHAR(50),
    recipient_name       VARCHAR(200) NOT NULL,
    phone                VARCHAR(30),
    address_line1        VARCHAR(255) NOT NULL,
    address_line2        VARCHAR(255),
    city                 VARCHAR(100) NOT NULL,
    state_or_region      VARCHAR(100),
    postal_code          VARCHAR(20) NOT NULL,
    country_code         CHAR(2) NOT NULL,
    is_default           BOOLEAN NOT NULL DEFAULT FALSE,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT addresses_user_fk FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT addresses_country_check CHECK (country_code ~ '^[A-Z]{2}$')
);

CREATE UNIQUE INDEX IF NOT EXISTS addresses_one_default_per_user
    ON addresses(user_id)
    WHERE is_default = TRUE;

CREATE TABLE IF NOT EXISTS orders (
    order_id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id              BIGINT NOT NULL,
    order_number         VARCHAR(50) NOT NULL,
    shipping_address_id  BIGINT,
    billing_address_id   BIGINT,
    status               VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    currency             CHAR(3) NOT NULL DEFAULT 'USD',
    subtotal             NUMERIC(12,2) NOT NULL,
    shipping_fee         NUMERIC(12,2) NOT NULL DEFAULT 0,
    tax_amount           NUMERIC(12,2) NOT NULL DEFAULT 0,
    discount_amount      NUMERIC(12,2) NOT NULL DEFAULT 0,
    total_amount         NUMERIC(12,2) NOT NULL,
    placed_at            TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT orders_number_unique UNIQUE (order_number),
    CONSTRAINT orders_user_fk FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT orders_shipping_address_fk FOREIGN KEY (shipping_address_id)
        REFERENCES addresses(address_id) ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT orders_billing_address_fk FOREIGN KEY (billing_address_id)
        REFERENCES addresses(address_id) ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT orders_status_check CHECK (
        status IN ('PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED')
    ),
    CONSTRAINT orders_currency_check CHECK (currency ~ '^[A-Z]{3}$'),
    CONSTRAINT orders_amounts_check CHECK (
        subtotal >= 0 AND shipping_fee >= 0 AND tax_amount >= 0
        AND discount_amount >= 0 AND total_amount >= 0
    )
);

CREATE TABLE IF NOT EXISTS order_items (
    order_item_id        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id             BIGINT NOT NULL,
    product_id           BIGINT,
    sku_snapshot         VARCHAR(100) NOT NULL,
    product_name_snapshot VARCHAR(200) NOT NULL,
    unit_price           NUMERIC(12,2) NOT NULL,
    quantity             INTEGER NOT NULL,
    line_total           NUMERIC(12,2) NOT NULL,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT order_items_order_fk FOREIGN KEY (order_id)
        REFERENCES orders(order_id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT order_items_product_fk FOREIGN KEY (product_id)
        REFERENCES products(product_id) ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT order_items_quantity_check CHECK (quantity > 0),
    CONSTRAINT order_items_amount_check CHECK (unit_price >= 0 AND line_total >= 0)
);

CREATE TABLE IF NOT EXISTS payments (
    payment_id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id             BIGINT NOT NULL,
    provider             VARCHAR(50),
    provider_payment_id  VARCHAR(255),
    amount               NUMERIC(12,2) NOT NULL,
    currency             CHAR(3) NOT NULL,
    status               VARCHAR(30) NOT NULL,
    paid_at              TIMESTAMPTZ,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT payments_order_fk FOREIGN KEY (order_id)
        REFERENCES orders(order_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT payments_amount_check CHECK (amount >= 0),
    CONSTRAINT payments_currency_check CHECK (currency ~ '^[A-Z]{3}$'),
    CONSTRAINT payments_status_check CHECK (
        status IN ('PENDING', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED', 'CANCELLED')
    )
);

CREATE UNIQUE INDEX IF NOT EXISTS payments_provider_reference_unique
    ON payments(provider, provider_payment_id)
    WHERE provider IS NOT NULL AND provider_payment_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS inventory (
    inventory_id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id           BIGINT NOT NULL,
    quantity             INTEGER NOT NULL DEFAULT 0,
    reserved_quantity    INTEGER NOT NULL DEFAULT 0,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT inventory_product_unique UNIQUE (product_id),
    CONSTRAINT inventory_product_fk FOREIGN KEY (product_id)
        REFERENCES products(product_id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT inventory_quantity_check CHECK (
        quantity >= 0 AND reserved_quantity >= 0 AND reserved_quantity <= quantity
    )
);

-- Lookup and filtering indexes
CREATE INDEX IF NOT EXISTS users_active_email_idx ON users(is_active, email);
CREATE INDEX IF NOT EXISTS categories_parent_idx ON categories(parent_category_id);
CREATE INDEX IF NOT EXISTS products_category_idx ON products(category_id);
CREATE INDEX IF NOT EXISTS products_active_category_idx ON products(is_active, category_id);
CREATE INDEX IF NOT EXISTS product_images_product_idx ON product_images(product_id, display_order);
CREATE INDEX IF NOT EXISTS cart_items_cart_idx ON cart_items(cart_id);
CREATE INDEX IF NOT EXISTS cart_items_product_idx ON cart_items(product_id);
CREATE INDEX IF NOT EXISTS addresses_user_idx ON addresses(user_id);
CREATE INDEX IF NOT EXISTS orders_user_placed_idx ON orders(user_id, placed_at DESC);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status);
CREATE INDEX IF NOT EXISTS order_items_order_idx ON order_items(order_id);
CREATE INDEX IF NOT EXISTS order_items_product_idx ON order_items(product_id);
CREATE INDEX IF NOT EXISTS payments_order_idx ON payments(order_id);
CREATE INDEX IF NOT EXISTS payments_status_idx ON payments(status);
CREATE INDEX IF NOT EXISTS inventory_product_idx ON inventory(product_id);

-- Keep updated_at current automatically
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

DO $$
DECLARE
    table_name TEXT;
BEGIN
    FOREACH table_name IN ARRAY ARRAY[
        'roles', 'users', 'categories', 'products', 'product_images',
        'carts', 'cart_items', 'addresses', 'orders', 'payments', 'inventory'
    ]
    LOOP
        EXECUTE format(
            'DROP TRIGGER IF EXISTS trg_%I_set_updated_at ON %I',
            table_name, table_name
        );
        EXECUTE format(
            'CREATE TRIGGER trg_%I_set_updated_at
             BEFORE UPDATE ON %I
             FOR EACH ROW EXECUTE FUNCTION set_updated_at()',
            table_name, table_name
        );
    END LOOP;
END;
$$;
