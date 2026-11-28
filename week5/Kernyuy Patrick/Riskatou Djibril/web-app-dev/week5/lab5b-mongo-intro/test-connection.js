require("dotenv").config();
const mongoose = require("mongoose");

async function testConnection() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to database:", mongoose.connection.name);
    await mongoose.disconnect();
    console.log("Disconnected cleanly");
  } catch (err) {
    console.error("Failed to connect:", err.message);
    process.exit(1);
  }
}

testConnection();
