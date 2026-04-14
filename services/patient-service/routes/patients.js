const express = require("express");
const router = express.Router();
const Patient = require("../models/Patient");
const auth = require("../middleware/auth");

// POST /patients
router.post("/", auth, async (req, res) => {
  try {
    const patient = new Patient(req.body);
    await patient.save();
    res.status(201).json(patient);
  } catch (err) {
    console.error("Create patient error:", err);
    res.status(400).json({ message: err.message });
  }
});

// GET /patients?page=&limit=&search=
router.get("/", auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const query = search
      ? {
          $or: [
            { name: { $regex: search, $options: "i" } },
            { contact: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    const [patients, total] = await Promise.all([
      Patient.find(query).skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 }),
      Patient.countDocuments(query),
    ]);

    res.json({
      patients,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) {
    console.error("Get patients error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// GET /patients/:id
router.get("/:id", auth, async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ message: "Patient not found" });
    res.json(patient);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

// PUT /patients/:id
router.put("/:id", auth, async (req, res) => {
  try {
    const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!patient) return res.status(404).json({ message: "Patient not found" });
    res.json(patient);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /patients/:id
router.delete("/:id", auth, async (req, res) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);
    if (!patient) return res.status(404).json({ message: "Patient not found" });
    res.json({ message: "Patient deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;
