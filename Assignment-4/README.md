# Assignment 4 — A Real Backend: API, Database, and Login

## Reference Site Details

**Same reference site as Assignment 2**

- **Site Name:** Apple Store
- **Full URL:** https://www.apple.com/store

## About the Project

This capstone builds on Assignment 3 by replacing the static `products.json` catalog with a real **Node.js + Express + MongoDB** REST API, hashed user authentication (`bcryptjs` + JWT), custom middleware, and protected order persistence.

### Architecture & Features Implemented

1. **Backend REST API (`Assignment-4/server/`)**
   - `GET /api/products` — Lists all products stored in MongoDB (with optional `?category=` filtering).
   - `GET /api/products/:id` — Returns a single product's details (`200` or `404`).
   - `POST /api/auth/register` — Registers a new user with `bcryptjs`-hashed password (`201`, `400`, `409`).
   - `POST /api/auth/login` — Authenticates credentials and returns a signed JWT (`200`, `400`, `401`).
   - `POST /api/orders` — Protected by JWT auth middleware (`401` if unauthenticated); validates cart + shipping info, computes authoritative totals from MongoDB, and saves the order linked to the logged-in user (`201`, `400`).
   - `GET /api/orders/mine` — Protected endpoint returning the logged-in user's order history (`200`, `401`).
   - Custom middlewares: `requestLogger` (`middleware/logger.js`) and `requireAuth` (`middleware/auth.js`).

2. **Updated Frontend (`Assignment-4/`)**
   - `index.html`, `product.html`, and `cart.html` fetch live product and order data from `/api/*` via `fetch()` (`script.js`).
   - Added `login.html` and `register.html` with JWT session persistence in `localStorage` and live header auth controls.

## How to Run

See [server/README.md](server/README.md) for database details. Quick start:

```bash
# 1. Start MongoDB locally on port 27017 (mongod)
# 2. Seed products into MongoDB
cd Assignment-4/server
npm install
npm run seed

# 3. Start the server (serves API + frontend)
npm start
```

Open `http://localhost:5000/index.html` in your browser.
