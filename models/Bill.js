const mongoose = require("mongoose");
const crypto = require("crypto");

const billSchema = new mongoose.Schema(
  {
    billId: { type: String, unique: true },
    patientRef: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    patient: { type: String, required: true },
    appointmentRef: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment", default: null },
    amount: { type: Number, required: true, min: 1 },
    date: { type: String, required: true },
    status: { type: String, enum: ["Pending", "Paid", "Cancelled"], default: "Pending" },
    paidDate: { type: String, default: null },
  },
  { timestamps: true }
);

billSchema.pre("validate", function (next) {
  if (!this.billId) {
    this.billId = "B" + crypto.randomBytes(3).toString("hex").toUpperCase();
  }
  next();
});

billSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
  },
});

module.exports = mongoose.model("Bill", billSchema);
