const Bill = require("../models/Bill");
const Patient = require("../models/Patient");
const { createRouter, today } = require("./helpers");

const router = createRouter();

router.get("/", async (_req, res) => {
  res.json(await Bill.find().sort({ createdAt: 1 }));
});

router.post("/", async (req, res) => {
  const patient = await Patient.findById(req.body?.patientId);
  if (!patient) return res.status(404).json({ message: "Patient not found" });
  const bill = await Bill.create({
    patientRef: patient._id,
    patient: patient.name,
    amount: req.body.amount,
    date: today(),
  });
  res.status(201).json(bill);
});

// Only a pending bill can be paid or cancelled
async function close(req, res, update) {
  const bill = await Bill.findOneAndUpdate({ _id: req.params.id, status: "Pending" }, update, { new: true });
  if (!bill) return res.status(409).json({ message: "Bill not found or no longer pending" });
  res.json(bill);
}

router.patch("/:id/pay", (req, res) => close(req, res, { status: "Paid", paidDate: today() }));
router.patch("/:id/cancel", (req, res) => close(req, res, { status: "Cancelled" }));

module.exports = router;
