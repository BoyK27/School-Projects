require("dotenv").config();
const mongoose = require("mongoose");
const Student = require("./models/Student");

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Student.init(); // wait for the unique email index

    const firstStudent = await Student.create({
      name: "Riskatou",
      email: "RISKATOU@WEEK5.LOCAL",
      age: 21
    });
    console.log("Created:", firstStudent.name, firstStudent.email, firstStudent._id.toString());

    await Student.create({
      name: "Bayo",
      email: "bayo-riskatou-djibril@week5.local",
      age: 19,
      course: "Data Science"
    });

    const allStudents = await Student.find();
    console.log(`There are ${allStudents.length} students`);

    const olderStudents = await Student.find({ age: { $gte: 20 } });
    console.log("Aged 20+:", olderStudents.map(student => student.name));
  } catch (error) {
    console.error("Error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

main();
