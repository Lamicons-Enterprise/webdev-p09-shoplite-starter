import { app } from "./app.js";
import { connectDB } from "./db.js";

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/shoplite";

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Add it to your .env file.");
  process.exit(1);
}

await connectDB(MONGO_URI);
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
