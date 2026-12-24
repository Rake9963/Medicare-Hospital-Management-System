const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const Bill = require("../models/Bill");
const { createRouter } = require("./helpers");

const router = createRouter();

router.get("/", async (_req, res) => {
  const [patients, doctors, appointments, paid] = await Promise.all([
    Patient.countDocuments(),
    Doctor.countDocuments(),
    Appointment.countDocuments(),
    Bill.aggregate([{ $match: { status: "Paid" } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
  ]);
  res.json({ patients, doctors, appointments, revenue: paid[0]?.total || 0 });
});

module.exports = router;
