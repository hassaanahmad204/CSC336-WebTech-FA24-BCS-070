# Apple Store Backend (`Assignment-4/server/`)

## Database Expected
- **MongoDB** (Community Server) running locally on `mongodb://127.0.0.1:27017`
- Database name: `apple_store_a4` (configured via `MONGO_URI` in `.env`, see `.env.example`)

## Setup & Run Instructions

1. Ensure MongoDB (`mongod`) is running locally on port `27017`.
2. Install dependencies inside `Assignment-4/server/`:
   ```bash
   npm install
   ```
3. Seed the `products` collection with the 8 Apple Store products:
   ```bash
   npm run seed
   ```
4. Start the Express server (serves both `/api/*` and the frontend at `http://localhost:5000`):
   ```bash
   npm start
   ```

## REST API Endpoints

| Method | Endpoint | Auth | Status Codes | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Public | `200`, `500` | List all products (optional `?category=` filter) |
| `GET` | `/api/products/:id` | Public | `200`, `400`, `404` | Get a single product by `id` slug or Mongo `_id` |
| `POST` | `/api/auth/register` | Public | `201`, `400`, `409` | Register a user with `bcryptjs`-hashed password & return JWT |
| `POST` | `/api/auth/login` | Public | `200`, `400`, `401` | Authenticate user credentials & return JWT |
| `GET` | `/api/auth/me` | Bearer JWT | `200`, `401` | Return current authenticated user |
| `POST` | `/api/orders` | Bearer JWT | `201`, `400`, `401` | Create order tied to logged-in user with server-verified prices |
| `GET` | `/api/orders/mine` | Bearer JWT | `200`, `401` | Fetch order history for logged-in user |
