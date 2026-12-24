const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const { createRouter, pick } = require("./helpers");

const router = createRouter();
const FIELDS = ["name", "specialization", "experience", "fee"];

router.get("/", async (_req, res) => {
  res.json(await Doctor.find().sort({ createdAt: 1 }));
});

router.post("/", async (req, res) => {
  res.status(201).json(await Doctor.create(pick(req.body, FIELDS)));
});

router.put("/:id", async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(req.params.id, pick(req.body, FIELDS), {
    new: true,
    runValidators: true,
  });
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });
  res.json(doctor);
});

router.delete("/:id", async (req, res) => {
  const active = await Appointment.exists({
    doctorRef: req.params.id,
    status: { $in: ["Confirmed", "Pending"] },
  });
  if (active) {
    return res.status(409).json({ message: "This doctor has active appointments. Delete those first." });
  }
  const doctor = await Doctor.findByIdAndDelete(req.params.id);
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });
  res.json({ message: "Doctor deleted" });
});

module.exports = router;
