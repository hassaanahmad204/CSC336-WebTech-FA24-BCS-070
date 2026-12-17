const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

// GET /api/products — list all products (supports optional ?category= filter)
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== "All") {
      filter.category = String(req.query.category).trim();
    }
    const products = await Product.find(filter).sort({ createdAt: 1 }).lean();
    return res.status(200).json(products);
  } catch (err) {
    return next(err);
  }
});

// GET /api/products/:id — fetch single product by slug id or Mongo _id
router.get("/:id", async (req, res, next) => {
  try {
    const paramId = String(req.params.id || "").trim();
    if (!paramId) {
      return res.status(400).json({ error: "Product ID is required." });
    }

    let product = await Product.findOne({ id: paramId }).lean();
    if (!product && mongoose.Types.ObjectId.isValid(paramId)) {
      product = await Product.findById(paramId).lean();
    }

    if (!product) {
      return res.status(404).json({ error: "Product not found." });
    }

    return res.status(200).json(product);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
