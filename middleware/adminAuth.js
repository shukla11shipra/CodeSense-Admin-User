import jwt from "jsonwebtoken";

export default function adminAuth(req, res, next) {
  const authHeader = req.headers.authorization || req.headers["x-access-token"];

  if (!authHeader)
    return res.status(401).json({ success: false, message: "No token provided" });

  // Accept either "Bearer <token>" or just "<token>"
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : authHeader;

  try {
    // Use ADMIN_JWT_SECRET for admin verification
    const decoded = jwt.verify(token, process.env.ADMIN_JWT_SECRET);

    if (!decoded || decoded.role !== "admin") {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized as admin" });
    }

    req.admin = decoded;
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ success: false, message: "Invalid or expired admin token" });
  }
}
