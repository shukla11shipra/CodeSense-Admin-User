import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";

// ROUTES
import explainRoutes from "./routes/explainRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();
const app = express();

// Resolve dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ====================== API ROUTES ========================
app.use("/api/explain", explainRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);  // ⭐ Admin Backend

// ====================== STATIC FILES ======================
app.use(express.static(path.join(__dirname, "public")));

// ====================== FALLBACK (EXPRESS v5 SAFE) ======================
// This replaces app.get("*") which crashes Express v5
app.use((req, res) => {
  // if someone hits /api but no route matched
  if (req.originalUrl.startsWith("/api")) {
    return res.status(404).json({ message: "API route not found" });
  }

  // otherwise return frontend index.html for SPA routing
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ====================== DATABASE + SERVER ======================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("MongoDB Error:", err.message));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
