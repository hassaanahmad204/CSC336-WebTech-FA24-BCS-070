const jwt = require("jsonwebtoken");

/**
 * Custom auth middleware: protects routes by requiring a valid Bearer JWT.
 */
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Authentication required. Please log in to continue.",
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      error: "Authentication token is missing.",
    });
  }

  try {
    const secret = process.env.JWT_SECRET || "assignment4_dev_jwt_secret_change_in_prod";
    const payload = jwt.verify(token, secret);
    req.user = {
      userId: payload.userId,
      email: payload.email,
      name: payload.name,
    };
    return next();
  } catch {
    return res.status(401).json({
      error: "Invalid or expired session token. Please log in again.",
    });
  }
}

module.exports = requireAuth;
