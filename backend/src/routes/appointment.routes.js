import express from "express";
import {
    createAppointment,
    getAppointmentById,
    getAppointmentByMRIRequest,
    updateAppointment,
    deleteAppointment,
} from "../controllers/appointment.controller.js";

const router = express.Router();

// Create appointment (usually after PATIENT_CONTACTED)
router.post("/", createAppointment);

// Get appointment by ID
router.get("/:id", getAppointmentById);

// Get appointment via MRI Request
router.get("/mri-request/:mriRequestId", getAppointmentByMRIRequest);

// Update appointment (reschedule / status change)
router.patch("/:id", updateAppointment);

// Delete / cancel appointment
router.delete("/:id", deleteAppointment);

export default router;
