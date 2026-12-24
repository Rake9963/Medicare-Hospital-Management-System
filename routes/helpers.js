const express = require("express");

// Creates a router whose async handlers report errors instead of crashing
function createRouter() {
  const router = express.Router();
  for (const method of ["get", "post", "put", "patch", "delete"]) {
    const original = router[method].bind(router);
    router[method] = (path, handler) =>
      original(path, async (req, res) => {
        try {
          await handler(req, res);
        } catch (err) {
          if (err.name === "ValidationError" || err.name === "CastError") {
            return res.status(400).json({ message: err.message });
          }
          if (err.code === 11000) {
            return res.status(409).json({ message: "That record or time slot already exists" });
          }
          console.error(err);
          res.status(500).json({ message: "Server error" });
        }
      });
  }
  return router;
}

// Today's date in India as YYYY-MM-DD
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

// Copies only the listed fields from the request body
const pick = (body = {}, fields) =>
  Object.fromEntries(fields.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

module.exports = { createRouter, today, pick };
