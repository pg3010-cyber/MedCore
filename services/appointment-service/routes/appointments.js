const express = require("express");
const router = express.Router();
const Appointment = require("../models/Appointment");
const auth = require("../middleware/auth");

// POST /appointments — with double-booking prevention
router.post("/", auth, async (req, res) => {
  try {
    const { doctorId, date, time, status } = req.body;

    // Check for double booking
    if (status !== "cancelled") {
      const existing = await Appointment.findOne({
        doctorId,
        date,
        time,
        status: "scheduled",
      });
      if (existing) {
        return res.status(409).json({ message: "Doctor already has an appointment at this date and time" });
      }
    }

    const appointment = new Appointment(req.body);
    await appointment.save();
    res.status(201).json(appointment);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Doctor already has an appointment at this date and time" });
    }
    res.status(400).json({ message: err.message });
  }
});

// GET /appointments?date=&doctorId=&patientId=&status=
router.get("/", auth, async (req, res) => {
  try {
    const { date, doctorId, patientId, status } = req.query;
    const query = {};
    if (date) query.date = date;
    if (doctorId) query.doctorId = doctorId;
    if (patientId) query.patientId = patientId;
    if (status) query.status = status;

    const appointments = await Appointment.find(query).sort({ date: 1, time: 1 });
    res.json({ appointments, total: appointments.length });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

// PUT /appointments/:id
router.put("/:id", auth, async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });
    res.json(appointment);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Doctor already has an appointment at this date and time" });
    }
    res.status(400).json({ message: err.message });
  }
});

// DELETE /appointments/:id
router.delete("/:id", auth, async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });
    res.json({ message: "Appointment deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;
