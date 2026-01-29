import express from "express";
import multer from "multer";
import {
    createMRIRequest,
    getMRIRequests,
    getMRIRequestById,
    assignMRIRequest,
    updateMRIRequestStatus,
    updateMRIRequest,
    createQuickMRIRequest
} from "../controllers/mriRequest.controller.js";

const router = express.Router();

// store files in memory buffer (not disk)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Create MRI request (doctor / admin)
// router.post("/", createMRIRequest);

router.post(
    "/",
    upload.fields([
        { name: "prescriptions", maxCount: 10 },
        { name: "reports", maxCount: 10 },
    ]),
    createMRIRequest
);


// List MRI requests (filters supported)
router.get("/", getMRIRequests);

// Get single MRI request
router.get("/:id", getMRIRequestById);

// Assign attendant / staff
router.patch("/:id/assign", assignMRIRequest);

// Update request status
// router.patch("/:id/status", updateMRIRequestStatus);

router.patch(
    "/:id",
    upload.fields([
        { name: "prescriptions", maxCount: 10 },
        { name: "reports", maxCount: 10 },
    ]),
    updateMRIRequest
);

// Quick MRI request (upload prescription only)
router.post(
    "/quick",
    upload.fields([{ name: "prescriptions", maxCount: 10 }]),
    createQuickMRIRequest
);


export default router;
