const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const {
  MAX_CART_QTY_Q,
  FREE_SHIPPING_THRESHOLD_T,
  STANDARD_SHIPPING_FEE,
} = require("../config/constants");

const router = express.Router();

function redirectBack(req, res) {
  const referer = req.get("Referer");
  if (referer) {
    try {
      const parsed = new URL(referer);
      return res.redirect(parsed.pathname + parsed.search);
    } catch {
      return res.redirect("/");
    }
  }
  return res.redirect("/");
}

// GET /cart — load cart products with a single $in query and compute totals on server
router.get("/", async (req, res, next) => {
  try {
    const rawCart = Array.isArray(req.session.cart) ? req.session.cart : [];
    const validIds = rawCart
      .map((entry) => entry.productId)
      .filter((id) => mongoose.isValidObjectId(id));

    if (validIds.length === 0) {
      return res.render("cart", {
        items: [],
        subtotal: 0,
        shipping: 0,
        isFreeShipping: false,
        remainingForFreeShipping: FREE_SHIPPING_THRESHOLD_T,
        grandTotal: 0,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD_T,
        maxCartQty: MAX_CART_QTY_Q,
        flashMessages: {
          success: req.flash("success"),
          error: req.flash("error"),
        },
      });
    }

    const dbProducts = await Product.find({ _id: { $in: validIds } });
    const productMap = new Map(dbProducts.map((p) => [String(p._id), p]));

    const items = rawCart
      .map((entry) => {
        const product = productMap.get(entry.productId);
        if (!product) return null;
        const qty = Number(entry.qty) || 1;
        return {
          product,
          qty,
          lineTotal: Number(product.price) * qty,
        };
      })
      .filter(Boolean);

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD_T;
    const shipping = items.length === 0 || isFreeShipping ? 0 : STANDARD_SHIPPING_FEE;
    const remainingForFreeShipping = isFreeShipping
      ? 0
      : FREE_SHIPPING_THRESHOLD_T - subtotal;
    const grandTotal = subtotal + shipping;

    return res.render("cart", {
      items,
      subtotal,
      shipping,
      isFreeShipping,
      remainingForFreeShipping,
      grandTotal,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD_T,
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

// POST /cart/add/:id — add product to session cart with Q and stock checks
router.post("/add/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      req.flash("error", "Product not found.");
      return redirectBack(req, res);
    }

    const product = await Product.findById(id);
    if (!product) {
      req.flash("error", "Product not found.");
      return redirectBack(req, res);
    }

    if (product.stock <= 0) {
      req.flash("error", `${product.name} is currently out of stock.`);
      return redirectBack(req, res);
    }

    const rawQty = req.body.quantity !== undefined ? req.body.quantity : 1;
    const requestedQty = Math.floor(Number(rawQty));
    if (!Number.isFinite(requestedQty) || requestedQty < 1) {
      req.flash("error", "Quantity must be at least 1.");
      return redirectBack(req, res);
    }

    if (!Array.isArray(req.session.cart)) {
      req.session.cart = [];
    }

    const productId = String(product._id);
    const existingItem = req.session.cart.find(
      (item) => item.productId === productId,
    );
    const currentQty = existingItem ? existingItem.qty : 0;
    const nextQty = currentQty + requestedQty;

    const maxAllowed = Math.min(MAX_CART_QTY_Q, product.stock);
    if (nextQty > maxAllowed) {
      if (product.stock < MAX_CART_QTY_Q) {
        req.flash(
          "error",
          `Cannot add ${product.name}: stock limit is ${product.stock}.`,
        );
      } else {
        req.flash(
          "error",
          `Cannot add ${product.name}: cart limit is ${MAX_CART_QTY_Q} per product.`,
        );
      }
      return redirectBack(req, res);
    }

    if (existingItem) {
      existingItem.qty = nextQty;
    } else {
      req.session.cart.push({ productId, qty: nextQty });
    }

    req.flash("success", `${product.name} added to cart`);
    return redirectBack(req, res);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
