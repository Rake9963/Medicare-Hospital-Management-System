// require("dotenv").config();
// const express = require("express");
// const cors = require("cors");
// const path = require("path");
// const connectDB = require("./config/db");
// const auth = require("./middleware/auth");
// const User = require("./models/User");

// const app = express();

// app.use(cors());
// app.use(express.json());
 
// ---- API ----
// app.use("/api/auth", require("./routes/auth"));
// app.use("/api/patients", auth, require("./routes/patients"));
// app.use("/api/doctors", auth, require("./routes/doctors"));
// app.use("/api/appointments", auth, require("./routes/appointments"));
// app.use("/api/bills", auth, require("./routes/bills"));
// app.use("/api/stats", auth, require("./routes/stats"));

// app.use("/api", (_req, res) => res.status(404).json({ message: "API route not found" }));


require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const path = require("path");
const connectDB = require("./config/db");
const auth = require("./middleware/auth");
const User = require("./models/User");

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
app.use(express.json({ limit: "1mb" }));

// ---- API ----
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: "Too many attempts, try again later" },
});

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authLimiter, require("./routes/auth"));
app.use("/api/patients", auth, require("./routes/patients"));
app.use("/api/doctors", auth, require("./routes/doctors"));
app.use("/api/appointments", auth, require("./routes/appointments"));
app.use("/api/bills", auth, require("./routes/bills"));
app.use("/api/stats", auth, require("./routes/stats"));

app.use("/api", (_req, res) => res.status(404).json({ message: "API route not found" }));

// ---- Frontend (static files) ----
app.use(express.static(path.join(__dirname, "public")));
app.get("/", (_req, res) => res.redirect("/medicare_Login.html"));

// ---- Start ----
const PORT = process.env.PORT || 5000;

connectDB().then(async () => {
  // Create the default admin automatically if it doesn't exist
  const email = (process.env.ADMIN_EMAIL || "admin@medicare.com").toLowerCase();
  if (!(await User.findOne({ email }))) {
    await User.create({
      name: "Admin User",
      email,
      password: process.env.ADMIN_PASSWORD || "admin123",
    });
    console.log("Default admin created:", email);
  }

  app.listen(PORT, () => console.log(`MediCare running at http://localhost:${PORT}`));
});