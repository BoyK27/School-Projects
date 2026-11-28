const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    age: {
      type: Number,
      min: [16, "Students must be at least 16"]
    },
    course: {
      type: String,
      default: "Web Application Development"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Student", studentSchema);
