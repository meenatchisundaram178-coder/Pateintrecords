const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
require("dotenv").config(); // Load environment variables

const app = express();
const PORT = process.env.PORT || 5000;

// ---------- MIDDLEWARE ----------
app.use(cors());
app.use(bodyParser.json());

// ---------- CONNECT MONGODB ----------
mongoose.connect(process.env.MONGO_URL)
    .then(() => console.log("MongoDB connected"))
    .catch(err => console.log("MongoDB connection error: ", err));

// ---------- PATIENT SCHEMA ----------
const patientSchema = new mongoose.Schema({
    // Patient Demographics
    branch: String,
    name: String,
    age: Number,
    gender: String,
    phone: String,
    email: String,
    address: String,

    // Refractive Error / Prescription (OD - Right Eye)
    sph_od: String,
    cyl_od: String,
    axis_od: String,
    add_od: String,

    // Refractive Error / Prescription (OS - Left Eye)
    sph_os: String,
    cyl_os: String,
    axis_os: String,
    add_os: String,

    // Examination Details
    vision_od: String,
    vision_os: String,
    pd: String, // Pupillary Distance

    // History and Notes
    systemicHistory: String,
    ocularHistory: String,
    eyeConditions: String,
    notes: String,

    // Appointment
    nextAppointment: String,

    // Billing/Sales
    total: Number,
    advance: Number,
    remaining: Number,
    coatings: [String],

    // Product Details
    frameType: String,
    lensType: String,
    contactLens: String,
}, { timestamps: true });

const Patient = mongoose.model("Patient", patientSchema);

// ---------- ROUTES ----------

// Test route
app.get("/", (req, res) => {
    res.send("Backend is running!");
});

// Add new patient (CREATE)
app.post("/add-patient", async (req, res) => {
    try {
        const patient = new Patient(req.body);
        await patient.save();
        res.status(200).json({ status: "success", message: "Patient saved successfully!" });
    } catch (err) {
        console.log(err);
        res.status(500).json({ status: "error", message: err.message });
    }
});

// Get all patients (READ all)
app.get("/patients", async (req, res) => {
    try {
        const patients = await Patient.find();
        res.json(patients);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get single patient by ID (READ one)
app.get("/patient/:id", async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id);
        if (!patient) return res.status(404).json({ message: "Patient not found" });
        res.json(patient);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update patient by ID (UPDATE) - *Route added for completeness*
app.put("/patient/:id", async (req, res) => {
    try {
        const patient = await Patient.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true, runValidators: true } // Return the updated document, run schema validators
        );
        if (!patient) return res.status(404).json({ message: "Patient not found" });
        res.json({ message: "Patient updated successfully", patient });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


// Delete patient by ID (DELETE) - THIS IS THE CORRECTED ROUTE
app.delete("/delete-patient/:id", async (req, res) => {
    try {
        const patient = await Patient.findByIdAndDelete(req.params.id);
        if (!patient) return res.status(404).json({ message: "Patient not found" });
        res.json({ message: "Patient deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ---------- START SERVER ----------
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});