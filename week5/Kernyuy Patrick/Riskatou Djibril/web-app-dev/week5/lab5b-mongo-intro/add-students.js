require("dotenv").config();
const mongoose = require("mongoose");
const Student = require("./models/Student");

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Student.init();

    const first = await Student.create({ name: "Ada", email: "ADA@uni.edu", age: 21 });
    console.log("Saved:", first.name, first.email, first._id.toString());

    await Student.create({ name: "Bayo", email: "bayo@uni.edu", age: 19, course: "Data Science" });

    const students = await Student.find();
    console.log("Total students:", students.length);

    const twentyPlus = await Student.find({ age: { $gte: 20 } });
    console.log("Students 20 and older:", twentyPlus.map(item => item.name));
  } catch (err) {
    console.error("Error:", err.message);
  } finally {
    await mongoose.disconnect();
  }
}

run();
