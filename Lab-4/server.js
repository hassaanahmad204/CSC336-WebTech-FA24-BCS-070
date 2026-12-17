const path = require("path");
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.static(__dirname));

const products = [
  { id: 1, name: 'MacBook Pro 16"', category: "Mac", price: 2499 },
  { id: 2, name: 'MacBook Air 15"', category: "Mac", price: 1299 },
  { id: 3, name: "iPhone 16 Pro", category: "iPhone", price: 999 },
  { id: 4, name: "iPad Pro (M4)", category: "iPad", price: 999 },
  { id: 5, name: "Apple Watch Series 10", category: "Watch", price: 399 },
  { id: 6, name: "AirPods Pro 2", category: "AirPods", price: 249 },
];

// Single API route returning hardcoded product array with 200 OK
app.get("/api/products", (req, res) => {
  res.status(200).json(products);
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Lab 4 server running at http://localhost:${PORT}`);
    console.log(`API endpoint: http://localhost:${PORT}/api/products`);
  });
}

module.exports = app;
