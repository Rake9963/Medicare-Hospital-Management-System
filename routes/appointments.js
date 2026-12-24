const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const Bill = require("../models/Bill");
const { createRouter, today } = require("./helpers");

const router = createRouter();

router.get("/", async (_req, res) => {
  res.json(await Appointment.find().sort({ date: 1, time: 1 }));
});

router.post("/", async (req, res) => {
  const { patientId, doctorId, date, time } = req.body || {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
    return res.status(400).json({ message: "A valid date and time are required" });
  }
  if (date < today()) {
    return res.status(400).json({ message: "The date cannot be in the past" });
  }
  const [patient, doctor] = await Promise.all([Patient.findById(patientId), Doctor.findById(doctorId)]);
  if (!patient || !doctor) {
    return res.status(404).json({ message: "Patient or doctor not found" });
  }
  const slot = { doctorRef: doctor._id, date, time, status: { $in: ["Confirmed", "Pending"] } };
  if (await Appointment.exists(slot)) {
    return res.status(409).json({ message: "This doctor is already booked at that time" });
  }
  const appointment = await Appointment.create({
    patientRef: patient._id,
    doctorRef: doctor._id,
    patient: patient.name,
    doctor: doctor.name,
    department: doctor.specialization,
    date,
    time,
  });
  if (doctor.fee > 0) {
    await Bill.create({
      patientRef: patient._id,
      patient: patient.name,
      appointmentRef: appointment._id,
      amount: doctor.fee,
      date: today(),
    });
  }
  res.status(201).json(appointment);
});

router.patch("/:id/status", async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ message: "Appointment not found" });
  appointment.status = req.body?.status;
  await appointment.save();
  if (appointment.status === "Cancelled") {
    await Bill.updateMany({ appointmentRef: appointment._id, status: "Pending" }, { status: "Cancelled" });
  }
  res.json(appointment);
});

router.delete("/:id", async (req, res) => {
  const appointment = await Appointment.findByIdAndDelete(req.params.id);
  if (!appointment) return res.status(404).json({ message: "Appointment not found" });
  await Bill.updateMany({ appointmentRef: appointment._id, status: "Pending" }, { status: "Cancelled" });
  res.json({ message: "Appointment deleted" });
});

module.exports = router;
