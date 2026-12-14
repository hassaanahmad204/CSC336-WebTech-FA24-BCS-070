# Assignment 3 — Making It Interactive: Cart, Validation, and Live Data

## Reference Site Details

**Same reference site as Assignment 2**

- **Site Name:** Apple Store
- **Full URL:** https://www.apple.com/store

## About the Project

This project builds on the responsive Apple Store clone from Assignment 2 and makes it fully interactive using plain ES6+ JavaScript (no frameworks).

### Features Implemented

1. **Dynamic Product Catalog (`products.json` + Fetch API)**
   - Moved all 8 Apple Store products out of static HTML into `products.json`.
   - `index.html` and `product.html` load product data asynchronously at page load using `fetch("products.json")` with `async/await` and `try/catch`.
   - Includes category filtering (`All`, `Mac`, `iPhone`, `iPad`, `Watch`, `AirPods`).
2. **Working "Add to Bag" & In-Memory Cart**
   - Clicking **Add to Bag** on any product card (`index.html`) or configured product (`product.html`) adds the item to the in-memory `cart` array (persisted in `localStorage` across pages), immediately updates the header bag badge (`#cartBadge`), and displays a confirmation toast.
3. **Interactive Cart Page (`cart.html`)**
   - Dynamically renders all cart items using JavaScript array methods (`map`, `filter`, `reduce`).
   - Supports increasing/decreasing quantities (`+` / `-` buttons or direct input), removing individual items, clearing the bag, and computing live item counts and running totals.
4. **Client-Side Checkout Form Validation (Regular Expressions)**
   - Validates **Full Name**, **Email Address**, **Phone Number**, and **Shipping Address** using `RegExp` patterns.
   - Displays clear per-field validation errors and blocks form submission when inputs are invalid or the bag is empty.

## Deliverables in `Assignment-3/`

- `index.html` — Dynamic storefront page
- `product.html` — Dynamic product configurator & detail page
- `cart.html` — Shopping bag & checkout page
- `products.json` — Product catalog data
- `script.js` — Application logic (Fetch API, cart state, DOM rendering, regex validation)
- `css/` — Bootstrap 5, Bootstrap Icons, and custom styles (`styles.css`)
- `README.md` — Project documentation

## How to Run Locally

Because `fetch("products.json")` requires an HTTP origin (browsers block `fetch` on `file://` URLs), run a local server inside `Assignment-3/`:

```bash
# Using Python
python -m http.server 5500

# Or using VS Code "Live Server" extension on index.html
```

Then open `http://localhost:5500/index.html` in your browser and open DevTools Console (`F12`) to verify zero console errors.
