const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const requireAuth = require("../middleware/auth");

const router = express.Router();

const NAME_REGEX = /^[a-zA-Z][a-zA-Z\s'.-]{1,59}$/;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function signToken(user) {
  const secret = process.env.JWT_SECRET || "assignment4_dev_jwt_secret_change_in_prod";
  return jwt.sign(
    {
      userId: String(user._id),
      email: user.email,
      name: user.name,
    },
    secret,
    { expiresIn: "7d" },
  );
}

// POST /api/auth/register — create user with hashed password
router.post("/register", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!NAME_REGEX.test(name)) {
      return res.status(400).json({
        error: "Enter a valid full name (2–60 letters; no numbers or symbols).",
      });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        error: "Enter a valid email address (e.g., name@example.com).",
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        error: "Password must be at least 6 characters long.",
      });
    }

    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return res.status(409).json({
        error: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });
    const token = signToken(user);

    return res.status(201).json({
      message: "Account registered successfully.",
      token,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/login — verify credentials and issue JWT token
router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!EMAIL_REGEX.test(email) || !password) {
      return res.status(400).json({
        error: "Valid email and password are required.",
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = signToken(user);
    return res.status(200).json({
      message: "Login successful.",
      token,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/auth/me — return currently authenticated user
router.get("/me", requireAuth, async (req, res) => {
  return res.status(200).json({ user: req.user });
});

module.exports = router;
