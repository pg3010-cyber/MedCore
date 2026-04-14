const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "Patient" },
    doctorId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "Doctor" },
    date: { type: String, required: true },
    time: { type: String, required: true },
    status: { type: String, enum: ["scheduled", "completed", "cancelled"], default: "scheduled" },
    notes: { type: String, trim: true, default: "" },
    patientName: { type: String, trim: true },
    doctorName: { type: String, trim: true },
  },
  { timestamps: true }
);

// Prevent double booking: same doctor, same date, same time
appointmentSchema.index({ doctorId: 1, date: 1, time: 1 }, { unique: true, partialFilterExpression: { status: "scheduled" } });

module.exports = mongoose.model("Appointment", appointmentSchema);
