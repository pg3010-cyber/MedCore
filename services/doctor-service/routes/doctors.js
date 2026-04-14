const express = require("express");
const router = express.Router();
const Doctor = require("../models/Doctor");
const auth = require("../middleware/auth");

// POST /doctors
router.post("/", auth, async (req, res) => {
  try {
    const doctor = new Doctor(req.body);
    await doctor.save();
    res.status(201).json(doctor);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /doctors?specialization=
router.get("/", auth, async (req, res) => {
  try {
    const { specialization } = req.query;
    const query = specialization ? { specialization: { $regex: specialization, $options: "i" } } : {};
    const doctors = await Doctor.find(query).sort({ name: 1 });
    res.json({ doctors, total: doctors.length });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

// GET /doctors/:id
router.get("/:id", auth, async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

// PUT /doctors/:id
router.put("/:id", auth, async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });
    res.json(doctor);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /doctors/:id
router.delete("/:id", auth, async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });
    res.json({ message: "Doctor deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;
