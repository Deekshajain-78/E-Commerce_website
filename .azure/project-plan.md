**Status**: Approved
**Created**: 2026-12-11
**Mode**: Planning

## 1. Project Overview
Create a frontend-only React application inside `frontend/` in the existing E-Commerce workspace. The existing Spring Boot/PostgreSQL backend remains untouched and no frontend-backend connection is configured.

## 2. Requirements
- React 18+ application created with Vite.
- JavaScript and JSX source files.
- Tailwind CSS for responsive styling.
- React Router DOM for customer and administrator route structures.
- Axios included as a dependency and initialized in `src/services` for later API integration.
- No backend calls or live datastore integration during this phase.
- Application authentication is out of scope.

## 3. Architecture
- Scaffold source code under `frontend/src`.
- Use route-level customer and admin layouts.
- Keep reusable UI in `src/components`.
- Keep area-specific components and pages in `src/customer` and `src/admin`.
- Keep Axios setup and future service modules in `src/services`.
- Keep shared application state in `src/context`, reusable logic in `src/hooks`, and pure helpers in `src/utils`.
- Use static or mock presentation data where needed; do not connect to the Spring Boot API.

## 4. Services
| Service | Technology | Responsibility |
|---|---|---|
| frontend | React, Vite, JavaScript, Tailwind CSS | Customer and admin UI with separate responsive route areas |

No backend service or datastore service is added by this plan.

## 5. Data & Storage
- No project datastore is required.
- Do not add database configuration or API environment variables.
- Store no production credentials or secrets in the frontend.
- Axios is installed and prepared only for future backend integration.

## 6. Design System & UI
**Component Library**: Tailwind CSS with reusable React components

- Customer routes: storefront, catalog browsing, product details, cart, and account placeholders as needed.
- Admin routes: dashboard, catalog management, and operational placeholder views.
- Responsive layouts: desktop navigation with compact/mobile navigation patterns.
- Shared components: buttons, cards, inputs, badges, tables, navigation, and layout shells.
- Use consistent spacing, typography, and accessible semantic markup.

## 7. Folder Structure
```
frontend/
├── package.json
├── vite.config.js
├── index.html
└── src/
    ├── assets/
    ├── components/
    ├── customer/
    │   ├── components/
    │   └── pages/
    ├── admin/
    │   ├── components/
    │   └── pages/
    ├── services/
    ├── context/
    ├── hooks/
    ├── utils/
    ├── App.jsx
    └── main.jsx
```

## 8. Routing
| Route area | Example paths | Layout |
|---|---|---|
| Customer | `/`, `/products`, `/products/:id`, `/cart` | Customer layout |
| Admin | `/admin`, `/admin/products`, `/admin/categories`, `/admin/orders` | Admin layout |
| Fallback | `*` | Not-found view |

Use browser routes through React Router DOM and isolate customer and admin layout shells.

## 9. Implementation Plan
1. Initialize the Vite React JavaScript project in `frontend/`.
2. Add Tailwind CSS, React Router DOM, and Axios dependencies.
3. Create the required source folders and shared entry files.
4. Implement responsive customer and admin layouts and route maps.
5. Add reusable components and area-specific placeholder pages.
6. Add an Axios client module and service stubs without making network calls.
7. Verify that routing, responsive rendering, imports, and production builds work.

## 10. Verification
- Run the frontend development build and production build.
- Verify customer routes and admin routes in desktop and mobile viewport sizes.
- Verify navigation, fallback behavior, and layout separation.
- Confirm no backend URL or API call is required to render the application.
- Leave the existing Java/Maven backend sources unchanged.
