import express from "express";
import multer from "multer";
import {
    createReport,
    getReportById,
    getReportsByMRIRequest,
    updateReport,
    deleteReport,
} from "../controllers/report.controller.js";

const router = express.Router();

// Store files in memory
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post("/", upload.single("file"), createReport);
router.get("/:id", getReportById);
router.get("/mri-request/:mriRequestId", getReportsByMRIRequest);
router.patch("/:id", updateReport);
router.delete("/:id", deleteReport);

export default router;
