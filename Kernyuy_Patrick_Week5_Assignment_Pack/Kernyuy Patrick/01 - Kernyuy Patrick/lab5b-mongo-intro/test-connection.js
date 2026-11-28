require("dotenv").config();
const mongoose = require("mongoose");

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to:", mongoose.connection.name);
    await mongoose.disconnect();
    console.log("Disconnected");
  } catch (error) {
    console.error("Connection failed:", error.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
}

main();
