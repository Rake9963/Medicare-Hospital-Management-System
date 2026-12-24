const Patient = require("../models/Patient");
const Appointment = require("../models/Appointment");
const Bill = require("../models/Bill");
const { createRouter, pick } = require("./helpers");

const router = createRouter();
const FIELDS = ["name", "age", "gender", "phone", "condition"];

router.get("/", async (_req, res) => {
  res.json(await Patient.find().sort({ createdAt: 1 }));
});

router.post("/", async (req, res) => {
  res.status(201).json(await Patient.create(pick(req.body, FIELDS)));
});

router.put("/:id", async (req, res) => {
  const patient = await Patient.findByIdAndUpdate(req.params.id, pick(req.body, FIELDS), {
    new: true,
    runValidators: true,
  });
  if (!patient) return res.status(404).json({ message: "Patient not found" });
  res.json(patient);
});

router.delete("/:id", async (req, res) => {
  const patient = await Patient.findByIdAndDelete(req.params.id);
  if (!patient) return res.status(404).json({ message: "Patient not found" });
  await Appointment.deleteMany({ patientRef: patient._id });
  await Bill.deleteMany({ patientRef: patient._id, status: { $ne: "Paid" } });
  res.json({ message: "Patient deleted" });
});

module.exports = router;
