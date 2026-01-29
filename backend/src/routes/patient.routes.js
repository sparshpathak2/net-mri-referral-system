import express from "express";
import {
    createPatient,
    getPatientById,
    updatePatient,
    deletePatient,
    checkPatientExists,
} from "../controllers/patient.controller.js";

const router = express.Router();


// Check by phone or UHID
router.get("/check", checkPatientExists);

// CRUD
router.post("/", createPatient);
router.get("/:id", getPatientById);
router.put("/:id", updatePatient);
router.delete("/:id", deletePatient);


export default router;
