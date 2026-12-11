# Integration Hand-off

## Backend
- Project folder: `frontend/`
- Run: `npm run dev`
- Port: Vite-selected local port
- Build: `npm run build`
- Health endpoint: none (frontend-only scaffold)

## Frontend
- Project folder: `frontend/`
- Build: `npm run build`
- Dev: `npm run dev`
- API seam: `src/services/apiClient.js`
- Future service seams: `src/services/productService.js`, `src/services/orderService.js`
- Mock files: `src/utils/mockData.js`; static cart state in `src/context/CartContext.jsx`
- Live wiring: integration agent may replace mock service implementations and retarget the existing Axios client. No call-site rewrite outside service imports if possible.
- Remove mock presentation state only if directed; retain static fallback only if the integration plan requires it.

## API Routes
- No live API routes are configured.
- Preserve customer routes: `/`, `/products`, `/products/:id`, `/cart`
- Preserve admin routes: `/admin`, `/admin/products`, `/admin/categories`, `/admin/orders`
- Preserve fallback route: `*`

## Database
- None.
- No migrations or seed data.
- No database connection variables.

## Shared Types
- JavaScript only; no shared package.

## Services
- Essential: frontend-only React/Vite application.
- Enhancement: future Spring Boot/PostgreSQL integration (not implemented or invoked).
