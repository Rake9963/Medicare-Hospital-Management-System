const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patientRef: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    doctorRef: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    // Denormalized for fast listing (same shape the frontend already uses)
    patient: { type: String, required: true },
    doctor: { type: String, required: true },
    department: { type: String, required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    time: { type: String, required: true }, // HH:mm
    status: {
      type: String,
      enum: ["Confirmed", "Pending", "Completed", "Cancelled"],
      default: "Confirmed",
    },
  },
  { timestamps: true }
);

// A doctor can't have two active appointments at the same date and time
appointmentSchema.index(
  { doctorRef: 1, date: 1, time: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ["Confirmed", "Pending"] } } }
);

appointmentSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
  },
});

module.exports = mongoose.model("Appointment", appointmentSchema);
