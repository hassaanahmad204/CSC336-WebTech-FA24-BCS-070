const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { MAX_CART_QTY_Q } = require("../config/constants");

const router = express.Router();

// GET / — load all products from MongoDB and render storefront
router.get("/", async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: 1 });
    return res.render("index", {
      products,
      flashMessages: {
        success: req.flash("success"),
        error: req.flash("error"),
      },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /products/:id — load single product by MongoDB _id
router.get("/products/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).render("404", {
        pageTitle: "Product Not Found - Apple Store",
        heading: "Product not found",
        message: "The requested product could not be found.",
      });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).render("404", {
        pageTitle: "Product Not Found - Apple Store",
        heading: "Product not found",
        message: "The requested product could not be found.",
      });
    }

    return res.render("product", {
      product,
      maxCartQty: MAX_CART_QTY_Q,
      flashMessages: {
        success: req.flash("success"),
        error: req.flash("error"),
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
