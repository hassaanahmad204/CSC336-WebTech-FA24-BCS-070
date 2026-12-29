const express = require("express");

const router = express.Router();

// GET / — render home page
router.get("/", (req, res) => {
  return res.render("index");
});

// GET /products/:id — render product detail page
router.get("/products/:id", (req, res) => {
  return res.render("product", { productId: req.params.id });
});

module.exports = router;
