function setTemplateLocals(req, res, next) {
  const cart =
    req.session && Array.isArray(req.session.cart) ? req.session.cart : [];

  res.locals.cartCount = cart.reduce(
    (sum, item) => sum + (Number(item.qty) || 0),
    0,
  );

  res.locals.flash = {
    success: typeof req.flash === "function" ? req.flash("success") : [],
    error: typeof req.flash === "function" ? req.flash("error") : [],
  };

  next();
}

module.exports = setTemplateLocals;
