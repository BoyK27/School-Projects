require("dotenv").config();
const mongoose = require("mongoose");

async function main() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to:", mongoose.connection.name);
  await mongoose.disconnect();
  console.log("Disconnected");
}

main().catch(err => {
  console.error("Connection error:", err.message);
  process.exit(1);
});
