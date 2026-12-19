const mongoose = require("mongoose");
const crypto = require("crypto");

const patientSchema = new mongoose.Schema(
  {
    patientId: { type: String, unique: true },
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 0, max: 120 },
    gender: { type: String, required: true, enum: ["Male", "Female", "Other"] },
    phone: { type: String, required: true, trim: true },
    condition: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

patientSchema.pre("validate", function (next) {
  if (!this.patientId) {
    this.patientId = "P" + crypto.randomBytes(3).toString("hex").toUpperCase();
  }
  next();
});

patientSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
  },
});

module.exports = mongoose.model("Patient", patientSchema);
