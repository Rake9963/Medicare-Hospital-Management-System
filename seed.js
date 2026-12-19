require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Patient = require("./models/Patient");
const Doctor = require("./models/Doctor");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  // Admin user
  const email = (process.env.ADMIN_EMAIL || "admin@medicare.com").toLowerCase();
  if (!(await User.findOne({ email }))) {
    await User.create({
      name: "Admin User",
      email,
      password: process.env.ADMIN_PASSWORD || "admin123",
    });
    console.log("Admin created:", email);
  } else {
    console.log("Admin already exists:", email);
  }

  // Sample doctors
  if ((await Doctor.countDocuments()) === 0) {
    await Doctor.create([
      { name: "Dr. Ananya Rao", specialization: "Cardiology", experience: 12, fee: 800 },
      { name: "Dr. Vikram Patel", specialization: "Neurology", experience: 8, fee: 700 },
      { name: "Dr. Sneha Reddy", specialization: "General Medicine", experience: 10, fee: 500 },
    ]);
    console.log("Sample doctors added");
  }

  // Sample patients
  if ((await Patient.countDocuments()) === 0) {
    await Patient.create([
      { name: "Rahul Sharma", age: 28, gender: "Male", phone: "9876543210", condition: "Fever" },
      { name: "Priya Reddy", age: 35, gender: "Female", phone: "9876543211", condition: "Migraine" },
      { name: "Arjun Kumar", age: 45, gender: "Male", phone: "9876543212", condition: "Diabetes" },
    ]);
    console.log("Sample patients added");
  }

  await mongoose.disconnect();
  console.log("Seeding done.");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
