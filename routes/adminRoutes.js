import express from "express";
import { adminLogin } from "../controllers/adminAuthController.js";
import {
  getOverviewStats,
  getUserWiseStats,
  getLanguageTrends,
  getRecentUserActivity
} from "../controllers/adminStatsController.js";

import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// Public (login)
router.post("/login", adminLogin);

// Protected endpoints
router.get("/stats/overview", adminAuth, getOverviewStats);
router.get("/stats/users", adminAuth, getUserWiseStats);
router.get("/stats/language-trends", adminAuth, getLanguageTrends);
router.get("/users/recent", adminAuth, getRecentUserActivity);

export default router;
