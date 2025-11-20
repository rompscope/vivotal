// ESM module
export default  function requireAuth(req, res, next) {
  const uid = req.signedCookies?.uid;        // we use SIGNED cookie "uid"
  if (!uid) return res.status(401).json({ error: "Not logged in" });
  req.userId = uid;
  next();
}

