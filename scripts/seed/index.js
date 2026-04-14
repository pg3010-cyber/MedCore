require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// ─── Models ──────────────────────────────────────────────────────────────────
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, default: "admin" },
}, { timestamps: true });

const patientSchema = new mongoose.Schema({
  name: String, age: Number, gender: String, contact: String,
  medicalHistory: [String], bloodGroup: String, address: String,
}, { timestamps: true });

const doctorSchema = new mongoose.Schema({
  name: String, specialization: String, experience: Number,
  availability: [String], contact: String, qualification: String,
}, { timestamps: true });

const appointmentSchema = new mongoose.Schema({
  patientId: mongoose.Schema.Types.ObjectId,
  doctorId: mongoose.Schema.Types.ObjectId,
  date: String, time: String,
  status: { type: String, default: "scheduled" },
  notes: String,
  patientName: String, doctorName: String,
}, { timestamps: true });

const User = mongoose.model("User", userSchema);
const Patient = mongoose.model("Patient", patientSchema);
const Doctor = mongoose.model("Doctor", doctorSchema);
const Appointment = mongoose.model("Appointment", appointmentSchema);

// ─── Data ────────────────────────────────────────────────────────────────────
const DOCTORS_DATA = [
  { name: "Arjun Sharma", specialization: "Cardiology", experience: 15, qualification: "MBBS, MD (Cardiology)", contact: "+91-9876543210", availability: ["Monday","Tuesday","Wednesday","Thursday","Friday"] },
  { name: "Priya Patel", specialization: "Neurology", experience: 12, qualification: "MBBS, DM (Neurology)", contact: "+91-9876543211", availability: ["Monday","Wednesday","Friday"] },
  { name: "Rajesh Kumar", specialization: "Orthopedics", experience: 18, qualification: "MBBS, MS (Ortho)", contact: "+91-9876543212", availability: ["Tuesday","Thursday","Saturday"] },
  { name: "Sunita Rao", specialization: "Pediatrics", experience: 10, qualification: "MBBS, MD (Pediatrics)", contact: "+91-9876543213", availability: ["Monday","Tuesday","Wednesday","Thursday","Friday"] },
  { name: "Vikram Singh", specialization: "Dermatology", experience: 8, qualification: "MBBS, DVD", contact: "+91-9876543214", availability: ["Monday","Wednesday","Friday","Saturday"] },
  { name: "Meera Nair", specialization: "Cardiology", experience: 20, qualification: "MBBS, DM (Cardiology), FACC", contact: "+91-9876543215", availability: ["Monday","Tuesday","Thursday","Friday"] },
  { name: "Suresh Iyer", specialization: "Neurology", experience: 14, qualification: "MBBS, MD, DM (Neurology)", contact: "+91-9876543216", availability: ["Tuesday","Wednesday","Thursday"] },
  { name: "Divya Gupta", specialization: "Orthopedics", experience: 9, qualification: "MBBS, MS (Ortho)", contact: "+91-9876543217", availability: ["Monday","Wednesday","Friday"] },
  { name: "Anand Joshi", specialization: "Pediatrics", experience: 7, qualification: "MBBS, DCH", contact: "+91-9876543218", availability: ["Tuesday","Thursday","Saturday"] },
  { name: "Kavitha Reddy", specialization: "Dermatology", experience: 11, qualification: "MBBS, MD (Dermatology)", contact: "+91-9876543219", availability: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"] },
];

const PATIENTS_DATA = [
  { name: "Ramesh Verma", age: 45, gender: "Male", contact: "+91-9123456701", bloodGroup: "O+", address: "12, Gandhi Nagar, Mumbai", medicalHistory: ["Diabetes", "Hypertension"] },
  { name: "Sushma Yadav", age: 32, gender: "Female", contact: "+91-9123456702", bloodGroup: "B+", address: "34, Shivaji Park, Pune", medicalHistory: ["Asthma"] },
  { name: "Harish Tiwari", age: 58, gender: "Male", contact: "+91-9123456703", bloodGroup: "A+", address: "7, MG Road, Bangalore", medicalHistory: ["Heart Disease", "Diabetes"] },
  { name: "Pooja Mehta", age: 27, gender: "Female", contact: "+91-9123456704", bloodGroup: "AB+", address: "56, Anna Nagar, Chennai", medicalHistory: [] },
  { name: "Sunil Saxena", age: 41, gender: "Male", contact: "+91-9123456705", bloodGroup: "O-", address: "89, Rajpath, Delhi", medicalHistory: ["Hypertension"] },
  { name: "Anita Krishnan", age: 35, gender: "Female", contact: "+91-9123456706", bloodGroup: "B-", address: "23, Connaught Place, Delhi", medicalHistory: ["Thyroid"] },
  { name: "Deepak Mishra", age: 62, gender: "Male", contact: "+91-9123456707", bloodGroup: "A-", address: "45, Park Street, Kolkata", medicalHistory: ["Arthritis", "Diabetes"] },
  { name: "Geeta Pillai", age: 29, gender: "Female", contact: "+91-9123456708", bloodGroup: "O+", address: "12, Marine Drive, Mumbai", medicalHistory: [] },
  { name: "Vinod Chakraborty", age: 50, gender: "Male", contact: "+91-9123456709", bloodGroup: "B+", address: "67, Salt Lake, Kolkata", medicalHistory: ["Kidney Stone"] },
  { name: "Lata Desai", age: 44, gender: "Female", contact: "+91-9123456710", bloodGroup: "AB-", address: "34, Navrangpura, Ahmedabad", medicalHistory: ["Migraine"] },
  { name: "Manoj Pandey", age: 38, gender: "Male", contact: "+91-9123456711", bloodGroup: "O+", address: "99, Hazratganj, Lucknow", medicalHistory: ["Back Pain"] },
  { name: "Rekha Bhatt", age: 55, gender: "Female", contact: "+91-9123456712", bloodGroup: "A+", address: "15, Koregaon Park, Pune", medicalHistory: ["Osteoporosis", "Hypertension"] },
  { name: "Santosh Naik", age: 30, gender: "Male", contact: "+91-9123456713", bloodGroup: "B+", address: "78, Whitefield, Bangalore", medicalHistory: [] },
  { name: "Usha Shetty", age: 47, gender: "Female", contact: "+91-9123456714", bloodGroup: "O-", address: "45, Bandra, Mumbai", medicalHistory: ["PCOD"] },
  { name: "Praveen Nambiar", age: 33, gender: "Male", contact: "+91-9123456715", bloodGroup: "A+", address: "12, Kakkanad, Kochi", medicalHistory: ["Asthma"] },
  { name: "Shweta Tripathi", age: 24, gender: "Female", contact: "+91-9123456716", bloodGroup: "B-", address: "56, Alwal, Hyderabad", medicalHistory: [] },
  { name: "Kiran Bhatia", age: 52, gender: "Male", contact: "+91-9123456717", bloodGroup: "AB+", address: "23, Sector 17, Chandigarh", medicalHistory: ["Diabetes", "Cholesterol"] },
  { name: "Nandini Kulkarni", age: 40, gender: "Female", contact: "+91-9123456718", bloodGroup: "O+", address: "89, Shivajinagar, Pune", medicalHistory: ["Fibromyalgia"] },
  { name: "Aditya Bansal", age: 19, gender: "Male", contact: "+91-9123456719", bloodGroup: "A-", address: "12, Vaishali, Ghaziabad", medicalHistory: [] },
  { name: "Pallavi Chandra", age: 36, gender: "Female", contact: "+91-9123456720", bloodGroup: "B+", address: "34, Boat Club Road, Pune", medicalHistory: ["Anemia"] },
  { name: "Rajan Goswami", age: 61, gender: "Male", contact: "+91-9123456721", bloodGroup: "O+", address: "56, Guwahati", medicalHistory: ["COPD", "Diabetes"] },
  { name: "Meena Agarwal", age: 43, gender: "Female", contact: "+91-9123456722", bloodGroup: "A+", address: "78, Civil Lines, Jaipur", medicalHistory: ["Hypertension"] },
  { name: "Tarun Kapoor", age: 26, gender: "Male", contact: "+91-9123456723", bloodGroup: "AB+", address: "90, Rajouri Garden, Delhi", medicalHistory: [] },
  { name: "Saroja Venkatesh", age: 49, gender: "Female", contact: "+91-9123456724", bloodGroup: "B+", address: "12, Mylapore, Chennai", medicalHistory: ["Diabetes"] },
  { name: "Nikhil Awasthi", age: 31, gender: "Male", contact: "+91-9123456725", bloodGroup: "O-", address: "34, Gomti Nagar, Lucknow", medicalHistory: ["Spondylitis"] },
  { name: "Kavitha Subramaniam", age: 54, gender: "Female", contact: "+91-9123456726", bloodGroup: "A+", address: "56, Besant Nagar, Chennai", medicalHistory: ["Thyroid", "Osteoporosis"] },
  { name: "Girish Patil", age: 37, gender: "Male", contact: "+91-9123456727", bloodGroup: "B-", address: "23, Dharwad, Karnataka", medicalHistory: [] },
  { name: "Rukmini Das", age: 68, gender: "Female", contact: "+91-9123456728", bloodGroup: "O+", address: "45, Bhubaneswar", medicalHistory: ["Arthritis", "Hypertension"] },
  { name: "Abhishek Choudhary", age: 22, gender: "Male", contact: "+91-9123456729", bloodGroup: "AB-", address: "12, Patna", medicalHistory: [] },
  { name: "Asha Rani", age: 39, gender: "Female", contact: "+91-9123456730", bloodGroup: "O+", address: "78, Indore", medicalHistory: ["PCOD", "Anemia"] },
];

const TIMES = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00"];
const STATUSES = ["scheduled", "scheduled", "scheduled", "completed", "cancelled"];

function getRandomDate(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split("T")[0];
}

async function seed() {
  let MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/medcore_db";

  // For Atlas URIs that don't include a DB name, inject medcore_db before the query string
  if (MONGO_URI.includes("mongodb+srv") && !MONGO_URI.includes("/medcore_db")) {
    MONGO_URI = MONGO_URI.replace("/?", "/medcore_db?").replace(/\/$/, "/medcore_db");
  }
  console.log(`\n🌱 Connecting to MongoDB...`);

  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 15000 });
    console.log("✅ Connected to MongoDB");

    // ── Admin user ──────────────────────────────────────────────────────────
    const existing = await User.findOne({ email: "admin@medcore.local" });
    if (!existing) {
      const hashed = await bcrypt.hash("admin123", 12);
      await User.create({ name: "Admin User", email: "admin@medcore.local", password: hashed, role: "admin" });
      console.log("✅ Admin user created");
    } else {
      console.log("⏭  Admin user already exists");
    }

    // ── Doctors ─────────────────────────────────────────────────────────────
    const existingDoctors = await Doctor.countDocuments();
    let doctors;
    if (existingDoctors >= 10) {
      console.log(`⏭  Doctors already seeded (${existingDoctors} found)`);
      doctors = await Doctor.find();
    } else {
      await Doctor.deleteMany({});
      doctors = await Doctor.insertMany(DOCTORS_DATA);
      console.log(`✅ ${doctors.length} doctors created`);
    }

    // ── Patients ─────────────────────────────────────────────────────────────
    const existingPatients = await Patient.countDocuments();
    let patients;
    if (existingPatients >= 30) {
      console.log(`⏭  Patients already seeded (${existingPatients} found)`);
      patients = await Patient.find();
    } else {
      await Patient.deleteMany({});
      patients = await Patient.insertMany(PATIENTS_DATA);
      console.log(`✅ ${patients.length} patients created`);
    }

    // ── Appointments ─────────────────────────────────────────────────────────
    const existingAppts = await Appointment.countDocuments();
    if (existingAppts >= 20) {
      console.log(`⏭  Appointments already seeded (${existingAppts} found)`);
    } else {
      await Appointment.deleteMany({});
      const appointments = [];
      const usedSlots = new Set();

      for (let i = 0; i < 20; i++) {
        const patient = patients[i % patients.length];
        const doctor = doctors[i % doctors.length];
        const daysOffset = Math.floor(Math.random() * 14) - 5;
        const date = getRandomDate(daysOffset);
        const time = TIMES[Math.floor(Math.random() * TIMES.length)];
        const status = STATUSES[Math.floor(Math.random() * STATUSES.length)];

        const slotKey = `${doctor._id}-${date}-${time}-${status}`;
        if (usedSlots.has(slotKey)) continue;
        usedSlots.add(slotKey);

        appointments.push({
          patientId: patient._id,
          patientName: patient.name,
          doctorId: doctor._id,
          doctorName: doctor.name,
          date,
          time,
          status,
          notes: status === "completed" ? "Consultation completed successfully." : "",
        });
      }

      await Appointment.insertMany(appointments);
      console.log(`✅ ${appointments.length} appointments created`);
    }

    console.log("\n🎉 Seed completed successfully!\n");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seed error:", err);
    process.exit(1);
  }
}

seed();
