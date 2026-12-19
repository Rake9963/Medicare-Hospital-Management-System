const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    specialization: {
      type: String,
      required: true,
      enum: ["Cardiology", "Neurology", "Orthopedics", "General Medicine", "Pediatrics", "Ophthalmology"],
    },
    experience: { type: Number, required: true, min: 0 },
    fee: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

doctorSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
  },
});

module.exports = mongoose.model("Doctor", doctorSchema);
