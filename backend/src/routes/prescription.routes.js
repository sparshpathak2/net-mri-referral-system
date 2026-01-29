import express from "express";
import multer from "multer";
import {
    getPrescriptionById,
    // getPrescriptionsByMRIRequest,
    updatePrescription,
    deletePrescription,
    createPrescription,
    getPrescriptionsByMRIRequest,
} from "../controllers/prescription.controller.js";

const router = express.Router();

// Store files in memory
const storage = multer.memoryStorage();
const upload = multer({ storage });


router.post("/", upload.single("file"), createPrescription);
router.get("/:id", getPrescriptionById);
router.get("/mri-request/:mriRequestId", getPrescriptionsByMRIRequest);
router.patch("/:id", updatePrescription);
router.delete("/:id", deletePrescription);

export default router;
