import Admin from "../models/Admin.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const signToken = (payload) => {
  return jwt.sign(payload, process.env.ADMIN_JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
};

export const adminLogin = async (req, res) => {
  try {
    const { email, password, adminSecretKey } = req.body;

    if (!email || !password || !adminSecretKey) {
      return res.status(400).json({ success: false, message: "Missing fields" });
    }

    if (adminSecretKey !== process.env.ADMIN_SECRET_KEY) {
      return res.status(401).json({ success: false, message: "Invalid admin secret key" });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
    if (!admin) {
      return res.status(404).json({ success: false, message: "Admin not found" });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Incorrect password" });
    }

    const token = signToken({ id: admin._id, role: "admin" });

    return res.json({
      success: true,
      token,
      admin: { id: admin._id, email: admin.email, name: admin.name }
    });

  } catch (err) {
    console.error("adminLogin error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
