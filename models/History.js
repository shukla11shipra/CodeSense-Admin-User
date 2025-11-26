import mongoose from "mongoose";

const historySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Store what the user typed
    code: {
      type: String,
      required: true
    },

    // Store explanation result (optional)
    explanation: {
      type: String
    },

    // Example: "Python", "JavaScript", "C++"
    language: {
      type: String,
      required: true
    },

    // Could be: "explanation", "analysis", "search"
    resultType: {
      type: String,
      default: "explanation"
    },

    // Time of search
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model("History", historySchema);
