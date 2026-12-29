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

    let items = [];
    let droppedCount = 0;

    if (validIds.length > 0) {
      const dbProducts = await Product.find({ _id: { $in: validIds } });
      const productMap = new Map(dbProducts.map((p) => [String(p._id), p]));

      const survivingCart = [];
      for (const entry of rawCart) {
        const product = productMap.get(entry.productId);
        if (!product) {
          droppedCount += 1;
          continue;
        }
        const qty = Number(entry.qty) || 1;
        survivingCart.push({ productId: String(product._id), qty });
        items.push({
          product,
          qty,
          lineTotal: Number(product.price) * qty,
        });
      }

      if (droppedCount > 0) {
        req.session.cart = survivingCart;
        res.locals.cartCount = survivingCart.reduce(
          (sum, entry) => sum + entry.qty,
          0,
        );
        res.locals.flash.error.push(
          droppedCount === 1
            ? "A product in your cart was removed because it is no longer available in the catalog."
            : `${droppedCount} products in your cart were removed because they are no longer available in the catalog.`,
        );
      }
    } else if (rawCart.length > 0) {
      req.session.cart = [];
      res.locals.cartCount = 0;
      res.locals.flash.error.push(
        "Unavailable products were removed from your cart.",
      );
    }

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD_T;
    const shipping =
      items.length === 0 || isFreeShipping ? 0 : STANDARD_SHIPPING_FEE;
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

// POST /cart/update/:id — update quantity (0 or less removes item)
router.post("/update/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!Array.isArray(req.session.cart)) {
      req.session.cart = [];
    }

    const existingIndex = req.session.cart.findIndex(
      (item) => item.productId === id,
    );
    if (existingIndex === -1) {
      req.flash("error", "Item not found in cart.");
      return res.redirect("/cart");
    }

    const requestedQty = Math.floor(Number(req.body.quantity));
    if (!Number.isFinite(requestedQty)) {
      req.flash("error", "Please enter a valid quantity.");
      return res.redirect("/cart");
    }

    if (requestedQty <= 0) {
      req.session.cart.splice(existingIndex, 1);
      req.flash("success", "Item removed from cart.");
      return res.redirect("/cart");
    }

    if (!mongoose.isValidObjectId(id)) {
      req.session.cart.splice(existingIndex, 1);
      req.flash("error", "Product no longer exists and was removed from cart.");
      return res.redirect("/cart");
    }

    const product = await Product.findById(id);
    if (!product) {
      req.session.cart.splice(existingIndex, 1);
      req.flash("error", "Product no longer exists and was removed from cart.");
      return res.redirect("/cart");
    }

    if (product.stock <= 0) {
      req.session.cart.splice(existingIndex, 1);
      req.flash(
        "error",
        `${product.name} is out of stock and was removed from your cart.`,
      );
      return res.redirect("/cart");
    }

    const maxAllowed = Math.min(MAX_CART_QTY_Q, product.stock);
    if (requestedQty > maxAllowed) {
      if (product.stock < MAX_CART_QTY_Q) {
        req.flash(
          "error",
          `Cannot update ${product.name}: stock limit is ${product.stock}.`,
        );
      } else {
        req.flash(
          "error",
          `Cannot update ${product.name}: cart limit is ${MAX_CART_QTY_Q} per product.`,
        );
      }
      return res.redirect("/cart");
    }

    req.session.cart[existingIndex].qty = requestedQty;
    req.flash("success", `Updated ${product.name} quantity to ${requestedQty}.`);
    return res.redirect("/cart");
  } catch (err) {
    return next(err);
  }
});

// POST /cart/remove/:id — remove a single item from cart
router.post("/remove/:id", (req, res) => {
  const { id } = req.params;
  if (Array.isArray(req.session.cart)) {
    req.session.cart = req.session.cart.filter(
      (item) => item.productId !== id,
    );
  }
  req.flash("success", "Item removed from cart.");
  return res.redirect("/cart");
});

// POST /cart/clear — empty entire cart
router.post("/clear", (req, res) => {
  req.session.cart = [];
  req.flash("success", "Cart cleared.");
  return res.redirect("/cart");
});

module.exports = router;
