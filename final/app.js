const path = require("path");
const dotenv = require("dotenv");
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const flash = require("connect-flash");

const requestLogger = require("./middleware/logger");
const setTemplateLocals = require("./middleware/locals");
const shopRouter = require("./routes/shop");
const cartRouter = require("./routes/cart");

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const MONGO_URI = process.env.MONGO_URI;
const SESSION_SECRET =
  process.env.SESSION_SECRET || "dev_fallback_session_secret_change_me";

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Custom request logger registered first so all requests are timed and logged
app.use(requestLogger);

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: false }));
app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 1000,
    },
  }),
);
app.use(flash());

// Populate res.locals.cartCount and res.locals.flash before routes
app.use(setTemplateLocals);

app.use("/", shopRouter);
app.use("/cart", cartRouter);

// Catch-all 404 handler for unknown URLs
app.use((req, res) => {
  return res.status(404).render("404", {
    pageTitle: "Page Not Found - Apple Store",
    heading: "Page not found",
    message: "The page you are looking for does not exist.",
  });
});

// Global error-handling middleware (4 parameters)
app.use((err, req, res, _next) => {
  console.error("Unhandled server error:", err);
  return res.status(500).render("500", {
    pageTitle: "Server Error - Apple Store",
  });
});

async function startServer() {
  if (!MONGO_URI) {
    console.error("Failed to start server: MONGO_URI is not set in .env");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
