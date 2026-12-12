import "dotenv/config";
import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { seedBooksIfEmpty } from "./config/seed.js";

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    if (process.env.SEED_BOOKS !== "false") {
      await seedBooksIfEmpty();
    }

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`CampusBooks server listening at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start CampusBooks server:", error.message);
    process.exit(1);
  }
}

startServer();
