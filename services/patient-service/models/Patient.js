const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 0, max: 150 },
    gender: { type: String, enum: ["Male", "Female", "Other"], required: true },
    contact: { type: String, required: true, trim: true },
    medicalHistory: { type: [String], default: [] },
    bloodGroup: { type: String, enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"], required: true },
    address: { type: String, trim: true },
  },
  { timestamps: true }
);

patientSchema.index({ name: "text", contact: "text" });

module.exports = mongoose.model("Patient", patientSchema);
