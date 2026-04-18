# Project Structure

```
ecommerce/
├── backend/
│   ├── routes/          # Express route handlers (one file per resource)
│   ├── db.js            # sql.js wrapper — exposes prepare() with .all/.get/.run
│   ├── server.js        # Express app entry point
│   └── shop.db          # SQLite database file (auto-generated, do not commit)
├── database/
│   └── init.sql         # Schema definition + seed data
└── frontend/
    ├── src/
    │   ├── api.js        # All fetch calls to the backend — centralized here
    │   ├── App.jsx       # Root component, defines routes
    │   ├── main.jsx      # React entry point
    │   ├── index.css     # Global styles
    │   ├── components/   # Shared/reusable components (Navbar, Toast, etc.)
    │   └── pages/        # One component per route (Home, Product, Cart)
    └── index.html        # Vite HTML entry
```

## Conventions

- Backend routes live in `backend/routes/` — one file per resource (e.g. `products.js`, `cart.js`)
- All backend DB access goes through `db.prepare()` — never use sql.js directly in routes
- All frontend API calls go through `frontend/src/api.js` — no inline fetch calls in components
- Pages go in `src/pages/`, reusable UI components go in `src/components/`
- No state management library — use React local state (`useState`, `useEffect`)
- No TypeScript — plain JS/JSX throughout
