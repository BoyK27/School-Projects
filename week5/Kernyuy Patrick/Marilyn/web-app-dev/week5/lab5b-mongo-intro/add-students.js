require("dotenv").config();
const mongoose = require("mongoose");
const Student = require("./models/Student");

async function main() {
  await mongoose.connect(process.env.MONGO_URI);
  await Student.init();

  const ada = await Student.create({ name: "Ada", email: "ADA@uni.edu", age: 21 });
  console.log("Created:", ada.name, ada.email, ada._id.toString());

  await Student.create({ name: "Bayo", email: "bayo@uni.edu", age: 19, course: "Data Science" });

  const all = await Student.find();
  console.log(`There are ${all.length} students`);

  const older = await Student.find({ age: { $gte: 20 } });
  console.log("Aged 20+:", older.map(s => s.name));

  await mongoose.disconnect();
}

main().catch(async error => {
  console.error("Error:", error.message);
  await mongoose.disconnect();
});
