# Web Technologies (CSC336) — Lab Final

- **Student Name:** Hassaan Ahmad
- **Registration Number:** FA24-BCS-070

## Personal Numbers (from Roll No. `FA24-BCS-070`)

- **N** = `70` (last two digits of `FA24-BCS-070`)
- **P** = `(70 mod 5) + 8 = 8` (number of products seeded into MongoDB)
- **Q** = `(70 mod 5) + 3 = 3` (maximum quantity of a single product allowed in cart)
- **T** = `70 × 100 = 7000` (order subtotal in Rs. from which shipping is free)

## Reference Site

- **Site Name:** Apple Store (Clone from Assignment 2)
- **URL:** https://www.apple.com/store

## How to Run

### 1. Environment Variables

Create `final/.env` (copy from `final/.env.example`) with:

- `PORT` — HTTP server port (defaults to `3000` if omitted)
- `MONGO_URI` — MongoDB connection string (e.g. `mongodb://127.0.0.1:27017/apple_store_final`)
- `SESSION_SECRET` — Secret key used by `express-session` to sign session cookies

### 2. Install, Seed, and Start

```powershell
cd final
npm install
npm run seed
npm start
```

Then open `http://localhost:3000` in your browser.

## Routes

- `GET /` — Fetches all products from MongoDB and renders `views/index.ejs` (shows `"No products available"` if empty).
- `GET /products/:id` — Validates the ObjectId, fetches one product via `findById`, and renders `views/product.ejs` or styled `404`.
- `GET /cart` — Loads session cart products in a single `$in` query, drops deleted products safely, and computes subtotal, shipping (`Rs. 200` or `"Free"` at `>= Rs. 7000`), and grand total.
- `POST /cart/add/:id` — Validates stock and cart limit (`Q = 3`), updates `req.session.cart`, sets a flash message, and redirects back.
- `POST /cart/update/:id` — Updates item quantity (enforcing `Q = 3` and stock; quantities `<= 0` remove the item) and redirects to `/cart`.
- `POST /cart/remove/:id` — Removes a single product from `req.session.cart` and redirects to `/cart`.
- `POST /cart/clear` — Empties `req.session.cart` and redirects to `/cart`.
- `USE *` (404 fallback) — Renders styled `views/404.ejs` with HTTP status `404` for unknown routes.
- `USE (err, req, res, _next)` (500 handler) — Logs the server error and renders generic `views/500.ejs` without technical details.

## Files Added, Modified, Moved, or Removed in `final/`

### Added

- `final/.env.example` — Template environment variables
- `final/.gitignore` — Excludes `node_modules/`, `.env`, and logs from Git
- `final/app.js` — Express entry point, MongoDB connection, session/flash, custom middleware, routes, and 404/500 handlers
- `final/config/constants.js` — Roll-number-derived constants (`N=70`, `P=8`, `Q=3`, `T=7000`, `STANDARD_SHIPPING_FEE=200`)
- `final/middleware/locals.js` — Pre-route middleware populating `res.locals.cartCount` and `res.locals.flash`
- `final/middleware/logger.js` — Custom request logger printing method, URL, status code, and duration in ms
- `final/models/Product.js` — Mongoose `Product` schema (`name`, `price`, `category`, `image`, `description`, `stock`, `timestamps`)
- `final/package.json` & `final/package-lock.json` — Dependencies and `start` / `seed` scripts
- `final/routes/shop.js` — Express router for `GET /` and `GET /products/:id`
- `final/routes/cart.js` — Express router for `GET /cart`, `POST /cart/add/:id`, `POST /cart/update/:id`, `POST /cart/remove/:id`, and `POST /cart/clear`
- `final/seed.js` — Idempotent seed script clearing existing products and inserting `P = 8` products
- `final/views/partials/header.ejs` & `final/views/partials/footer.ejs` — Shared Assignment 2 header (with cart badge & flash banner) and footer partials
- `final/views/index.ejs` — Storefront catalog page rendered from MongoDB
- `final/views/product.ejs` — Single product detail page with stock status and quantity form
- `final/views/cart.ejs` — Session cart view with line totals, shipping message, update/remove/clear actions
- `final/views/404.ejs` & `final/views/500.ejs` — Styled error pages using shared header/footer partials

### Modified

- `final/README.md` — Updated with student info, personal numbers, setup instructions, routes, changed files, and AI tool disclosure

### Moved to `final/public/`

- `final/css/*` → `final/public/css/*`
- `final/homepage-desktop.png` → `final/public/homepage-desktop.png`

### Removed from `final/` after converting to EJS

- `final/index.html` → replaced by `final/views/index.ejs`
- `final/product.html` → replaced by `final/views/product.ejs`
- `final/Assignment2_Hassaan_FA24-BCS-070.pdf` — superseded by `final/FA24-BCS-070-final.pdf`

## AI Tools Used

- **Antigravity (Google DeepMind)** — Used for structuring Express routes, EJS partials, Mongoose models/seeding, session cart logic, and README documentation.
