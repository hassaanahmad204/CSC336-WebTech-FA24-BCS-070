const express = require("express");
const Order = require("../models/Order");
const Product = require("../models/Product");
const requireAuth = require("../middleware/auth");

const router = express.Router();

const NAME_REGEX = /^[a-zA-Z][a-zA-Z\s'.-]{1,59}$/;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_FORMAT_REGEX = /^\+?[\d\s\-()]{10,18}$/;
const ADDRESS_REGEX = /^[a-zA-Z0-9\s,.\-#/]{10,150}$/;

function isValidPhone(value) {
  const digitsOnly = value.match(/\d/g) || [];
  return PHONE_FORMAT_REGEX.test(value) && digitsOnly.length >= 10 && digitsOnly.length <= 15;
}

// POST /api/orders — protected route; creates order linked to logged-in user
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const items = Array.isArray(req.body.items) ? req.body.items : [];
    const shipping = req.body.shipping || {};

    if (items.length === 0) {
      return res.status(400).json({
        error: "Your cart is empty. Add at least one item before placing an order.",
      });
    }

    const name = String(shipping.name || "").trim();
    const email = String(shipping.email || "").trim();
    const phone = String(shipping.phone || "").trim();
    const address = String(shipping.address || "").trim();

    if (
      !NAME_REGEX.test(name) ||
      !EMAIL_REGEX.test(email) ||
      !isValidPhone(phone) ||
      !ADDRESS_REGEX.test(address)
    ) {
      return res.status(400).json({
        error: "Please provide valid shipping name, email, phone, and address.",
      });
    }

    // Verify products and compute authoritative unit prices from MongoDB
    const productIds = [...new Set(items.map((item) => String(item.id || item.productId || "").trim()))];
    const dbProducts = await Product.find({ id: { $in: productIds } }).lean();
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    const normalizedItems = [];
    let totalAmount = 0;

    for (const raw of items) {
      const productId = String(raw.id || raw.productId || "").trim();
      const dbProduct = productMap.get(productId);
      if (!dbProduct) {
        return res.status(400).json({
          error: `Unknown product in cart: ${productId || "(missing id)"}`,
        });
      }

      const quantity = Math.floor(Number(raw.quantity));
      if (!Number.isFinite(quantity) || quantity < 1 || quantity > 99) {
        return res.status(400).json({
          error: `Invalid quantity for ${dbProduct.name}.`,
        });
      }

      const finish = String(raw.finish || dbProduct.finishes[0] || "Standard");
      const configLabel = String(
        raw.configLabel || (dbProduct.configs[0] ? dbProduct.configs[0].label : "Base"),
      );
      const matchedConfig = (dbProduct.configs || []).find(
        (c) => c.label === configLabel,
      );
      const priceDelta = matchedConfig ? Number(matchedConfig.priceDelta) || 0 : 0;
      const authoritativePrice = Number(dbProduct.price) + priceDelta;

      totalAmount += authoritativePrice * quantity;
      normalizedItems.push({
        productId: dbProduct.id,
        name: dbProduct.name,
        finish,
        configLabel,
        price: authoritativePrice,
        quantity,
      });
    }

    const orderNumber = `APL-${Math.floor(100000 + Math.random() * 900000)}`;
    const order = await Order.create({
      user: req.user.userId,
      orderNumber,
      items: normalizedItems,
      shipping: { name, email, phone, address },
      totalAmount,
    });

    return res.status(201).json({
      message: "Order placed successfully.",
      orderNumber: order.orderNumber,
      totalAmount: order.totalAmount,
      itemCount: normalizedItems.reduce((sum, item) => sum + item.quantity, 0),
      orderId: String(order._id),
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/orders/mine — list orders placed by the logged-in user
router.get("/mine", requireAuth, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.userId })
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json(orders);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
