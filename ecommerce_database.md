# E-Commerce PostgreSQL Database

## ER Diagram

```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : assigns
    USERS ||--o| CARTS : owns
    USERS ||--o{ ADDRESSES : has
    USERS ||--o{ ORDERS : places
    CARTS ||--o{ CART_ITEMS : contains
    PRODUCTS ||--o{ CART_ITEMS : is_in
    CATEGORIES ||--o{ CATEGORIES : contains
    CATEGORIES ||--o{ PRODUCTS : categorizes
    PRODUCTS ||--o{ PRODUCT_IMAGES : has
    PRODUCTS ||--o| INVENTORY : tracks
    ORDERS ||--o{ ORDER_ITEMS : contains
    PRODUCTS o|--o{ ORDER_ITEMS : may_reference
    ORDERS o|--o| ADDRESSES : ships_to
    ORDERS o|--o| ADDRESSES : bills_to
    ORDERS ||--o{ PAYMENTS : has

    USERS {
        bigint user_id PK
        varchar email UK
        varchar password_hash
        varchar first_name
        varchar last_name
        varchar phone
        boolean is_active
        timestamptz email_verified_at
        timestamptz created_at
        timestamptz updated_at
    }

    ROLES {
        bigint role_id PK
        varchar name UK
        varchar slug UK
    }

    USER_ROLES {
        bigint user_id PK_FK
        bigint role_id PK_FK
        timestamptz assigned_at
    }

    CATEGORIES {
        bigint category_id PK
        bigint parent_category_id FK
        varchar name
        varchar slug UK
    }

    PRODUCTS {
        bigint product_id PK
        bigint category_id FK
        varchar sku UK
        varchar name
        varchar slug UK
        numeric price
    }

    PRODUCT_IMAGES {
        bigint image_id PK
        bigint product_id FK
        varchar image_url
        smallint display_order
        boolean is_primary
    }

    CARTS {
        bigint cart_id PK
        bigint user_id FK_UK
    }

    CART_ITEMS {
        bigint cart_item_id PK
        bigint cart_id FK
        bigint product_id FK
        integer quantity
        numeric unit_price
    }

    ADDRESSES {
        bigint address_id PK
        bigint user_id FK
        varchar recipient_name
        varchar postal_code
        char country_code
        boolean is_default
    }

    ORDERS {
        bigint order_id PK
        bigint user_id FK
        bigint shipping_address_id FK
        bigint billing_address_id FK
        varchar order_number UK
        varchar status
        numeric total_amount
    }

    ORDER_ITEMS {
        bigint order_item_id PK
        bigint order_id FK
        bigint product_id FK
        varchar sku_snapshot
        varchar product_name_snapshot
        numeric unit_price
        integer quantity
        numeric line_total
    }

    PAYMENTS {
        bigint payment_id PK
        bigint order_id FK
        varchar provider
        varchar provider_payment_id
        numeric amount
        varchar status
    }

    INVENTORY {
        bigint inventory_id PK
        bigint product_id FK_UK
        integer quantity
        integer reserved_quantity
    }
```

## Table-by-table explanation

| Table | Purpose and relationships |
|---|---|
| `roles` | Stores reusable role records. `customer` and `admin` are seeded as roles. |
| `users` | Stores customer and administrator accounts. Email is unique. |
| `user_roles` | Many-to-many join table assigning one or more roles to each user. |
| `categories` | Hierarchical product categories through `parent_category_id`; a category can contain subcategories. |
| `products` | Product catalog entries. Price is `NUMERIC(12,2)` and SKU/slug are unique. |
| `product_images` | One-to-many product images. Display order is unique per product and only one image can be primary. |
| `carts` | One cart per user, enforced by a unique `user_id`. |
| `cart_items` | Products and quantities in a cart. Each product occurs once per cart. |
| `addresses` | Multiple saved addresses per user. A partial unique index allows at most one default address per user. |
| `orders` | Immutable purchase history: owner, status, totals, and optional shipping/billing address references. |
| `order_items` | Purchased-line snapshot. SKU, name, price, and total are stored so later catalog changes do not alter history. |
| `payments` | Payment attempts or captures associated with an order. It supports retries and partial/refund states. |
| `inventory` | One inventory record per product, with available `quantity` and `reserved_quantity`. |

## Setup

From `psql`, connect to the existing database and run:

```sql
\c "E-CommerceDatabase"
\i ecommerce_database.sql
\i ecommerce_sample_inserts.sql
```

## Important constraints

- Primary keys use PostgreSQL `BIGINT` identity columns.
- Product, cart, order-item, order, and payment monetary values use `NUMERIC(12,2)`.
- Deleting a cart or product image cascades dependent cart/image records.
- Deleting a user cascades that user's cart, roles, and addresses.
- Deleting a user who has orders is restricted to preserve order history.
- Deleting an address sets an order address reference to `NULL`; `order_items` retain snapshots.
- `updated_at` is maintained automatically by database triggers on mutable tables.
