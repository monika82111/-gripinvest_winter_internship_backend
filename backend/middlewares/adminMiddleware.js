module.exports = function (req, res, next) {
  // Simple admin check: allow if email matches ADMIN_EMAIL or role === 'admin'
  const adminEmail = process.env.ADMIN_EMAIL;
  if (
    req.user?.role === "admin" ||
    (adminEmail && req.user?.email === adminEmail)
  ) {
    return next();
  }
  return res.status(403).json({ message: "Forbidden: Admins only" });
};
