# Tech Stack

## Frontend
- React 18 with JSX
- React Router v6 (client-side routing)
- Vite 5 (dev server + build tool)
- Plain CSS (no CSS framework)

## Backend
- Node.js with Express 4
- sql.js (SQLite via WebAssembly) — database persisted to `backend/shop.db`
- CORS enabled for local dev

## Database
- SQLite schema defined in `database/init.sql`
- Tables: `products`, `cart_items`, `reviews`
- DB is auto-initialized from schema on first run if `shop.db` doesn't exist

## Common Commands

### Backend (run from `ecommerce/backend/`)
```bash
npm install
npm start        # production — node server.js, port 4000
npm run dev      # development — nodemon with auto-reload
```

### Frontend (run from `ecommerce/frontend/`)
```bash
npm install
npm run dev      # Vite dev server, port 3000
npm run build    # production build to dist/
npm run preview  # preview production build
```

## API
- Base URL: `/api`
- Frontend proxies `/api` to `http://localhost:4000` via Vite config
- All API functions are centralized in `frontend/src/api.js`
