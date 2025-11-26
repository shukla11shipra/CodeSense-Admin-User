// scripts/seedAdmin.js
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";

dotenv.config();

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to Mongo");

    const email = process.env.SEED_ADMIN_EMAIL;
    const password = process.env.SEED_ADMIN_PASSWORD;
    const secretKey = process.env.ADMIN_SECRET_KEY; // from .env

    if (!email || !password || !secretKey) {
      console.log("Missing required ENV values (email / password / ADMIN_SECRET_KEY)");
      process.exit(1);
    }

    // check if admin exists
    const existing = await Admin.findOne({ email });
    if (existing) {
      console.log("Admin already exists:", existing.email);
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await Admin.create({
      email,
      password: hashedPassword,
      name: "Admin"
      // ❗ DO NOT store secretKey inside DB
    });

    console.log("Admin created:");
    console.log("Email:", email);
    console.log("Password:", password);
    console.log("Secret Key (from .env):", secretKey);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seedAdmin();
