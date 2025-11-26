import mongoose from "mongoose";

const explanationSchema = new mongoose.Schema({
    code: String,
    result: String,
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Explanation", explanationSchema);
