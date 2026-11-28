require("dotenv").config();
const mongoose = require("mongoose");
const Student = require("./models/Student");

async function main() {
  await mongoose.connect(process.env.MONGO_URI);
  await Student.init();

  const ada = await Student.create({ name: "Ada", email: "ADA@uni.edu", age: 21 });
  console.log("Created:", ada.name, ada.email, ada._id.toString());

  await Student.create({ name: "Bayo", email: "bayo@uni.edu", age: 19, course: "Data Science" });

  const allStudents = await Student.find();
  console.log(`Total students: ${allStudents.length}`);

  const olderStudents = await Student.find({ age: { $gte: 20 } });
  console.log("Aged 20+:", olderStudents.map(s => s.name));

  await mongoose.disconnect();
}

main().catch(async err => {
  console.error("Error:", err.message);
  await mongoose.disconnect();
});
