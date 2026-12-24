const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/auth");
const { createRouter } = require("./helpers");

const router = createRouter();

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "8h" });
  res.json({ token });
});

// Off by default: every account can see all patient data
router.post("/register", async (req, res) => {
  if (process.env.ALLOW_REGISTRATION !== "true") {
    return res.status(403).json({ message: "Registration is disabled. Contact the administrator." });
  }
  const { fullName, email, password } = req.body || {};
  if (![fullName, email, password].every((v) => typeof v === "string" && v.trim())) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters" });
  }
  if (await User.findOne({ email: email.trim().toLowerCase() })) {
    return res.status(409).json({ message: "An account with this email already exists" });
  }
  await User.create({ name: fullName.trim(), email, password, role: "Staff" });
  res.status(201).json({ message: "Registration successful! Please login." });
});

router.get("/me", (req, res) =>
  new Promise((resolve, reject) => {
    auth(req, res, async () => {
      try {
        const user = await User.findById(req.user.id);
        if (!user) res.status(401).json({ message: "Account not found" });
        else res.json({ name: user.name, email: user.email, role: user.role });
        resolve();
      } catch (err) {
        reject(err);
      }
    });
    if (res.headersSent) resolve();
  })
);

module.exports = router;
