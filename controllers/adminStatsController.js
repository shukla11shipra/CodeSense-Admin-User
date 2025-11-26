import User from "../models/User.js";
import History from "../models/History.js";
import mongoose from "mongoose";

/**
 * GET /api/admin/stats/overview
 * Returns: { userCount, totalSearches, totalAnalyses, languagesSupported: [lang], topLanguages: [{lang,count}], recentActivityCount }
 */
export const getOverviewStats = async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const totalSearches = await History.countDocuments();
    const totalAnalyses = await History.countDocuments({ resultType: "analysis" });

    // languages supported (distinct)
    const languages = await History.distinct("language");
    // top languages by count
    const topLanguages = await History.aggregate([
      { $match: { language: { $exists: true, $ne: null } } },
      { $group: { _id: "$language", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      { $project: { language: "$_id", count: 1, _id: 0 } }
    ]);

    res.json({
      overall: {
        userCount,
        totalSearches,
        totalAnalyses,
        languagesSupported: languages.length,
        topLanguages
      }
    });
  } catch (err) {
    console.error("getOverviewStats error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * GET /api/admin/stats/users
 * Query params: page, limit, sort
 * Returns: paginated user stats (user info, totalSearches, lastActivity)
 */
export const getUserWiseStats = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || "1"));
    const limit = Math.max(10, parseInt(req.query.limit || "25"));
    const skip = (page - 1) * limit;

    // Aggregate users with counts and last activity
    const agg = await User.aggregate([
      // join histories
      {
        $lookup: {
          from: "histories",
          localField: "_id",
          foreignField: "userId",
          as: "history"
        }
      },
      {
        $project: {
          name: 1,
          email: 1,
          mainLanguage: 1,
          createdAt: 1,
          totalSearches: { $size: "$history" },
          lastActivity: { $max: "$history.createdAt" }
        }
      },
      { $sort: { totalSearches: -1 } },
      { $skip: skip },
      { $limit: limit }
    ]);

    // total users count for pagination
    const total = await User.countDocuments();

    res.json({ data: agg, page, limit, total });
  } catch (err) {
    console.error("getUserWiseStats error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * GET /api/admin/stats/language-trends
 * Query params: range (days) e.g. ?range=7
 * Returns: timeseries per language for last N days (daily buckets)
 */
export const getLanguageTrends = async (req, res) => {
  try {
    const rangeDays = Math.max(1, parseInt(req.query.range || "7")); // default 7 days
    const end = new Date(); // now
    // start is rangeDays days ago at 00:00
    const start = new Date(end.getTime() - (rangeDays - 1) * 24 * 60 * 60 * 1000);
    start.setHours(0, 0, 0, 0);

    // pipeline: filter by date range, group by date and language, then pivot
    const pipeline = [
      { $match: { createdAt: { $gte: start, $lte: end }, language: { $exists: true, $ne: null } } },
      {
        $addFields: {
          day: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" }
          }
        }
      },
      {
        $group: {
          _id: { day: "$day", lang: "$language" },
          count: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: "$_id.day",
          counts: {
            $push: { k: "$_id.lang", v: "$count" }
          }
        }
      },
      { $sort: { _id: 1 } }
    ];

    const rows = await History.aggregate(pipeline);

    // build a map of day -> {lang: count}
    const dayMap = {};
    const langSet = new Set();
    rows.forEach(r => {
      const day = r._id;
      dayMap[day] = {};
      r.counts.forEach(kv => {
        dayMap[day][kv.k] = kv.v;
        langSet.add(kv.k);
      });
    });

    // Build full date array (string) from start to end
    const dates = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const iso = d.toISOString().slice(0, 10);
      dates.push(iso);
      if (!dayMap[iso]) dayMap[iso] = {};
    }

    const languages = Array.from(langSet);

    // For each language produce array of counts aligned with dates
    const series = languages.map(lang => ({
      language: lang,
      data: dates.map(date => dayMap[date][lang] || 0)
    }));

    res.json({ dates, series });
  } catch (err) {
    console.error("getLanguageTrends error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * GET /api/admin/users/recent
 * Returns: last N history events joined with user info
 */
export const getRecentUserActivity = async (req, res) => {
  try {
    const limit = Math.max(10, parseInt(req.query.limit || "20"));

    const recent = await History.aggregate([
      { $sort: { createdAt: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          query: 1,
          language: 1,
          resultType: 1,
          createdAt: 1,
          "user._id": 1,
          "user.name": 1,
          "user.email": 1
        }
      }
    ]);

    res.json({ data: recent });
  } catch (err) {
    console.error("getRecentUserActivity error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
