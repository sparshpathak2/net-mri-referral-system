import express from "express";
import {
    createScanPrice,
    getAllScanPrices,
    getScanPriceById,
    updateScanPrice,
    getScanPricesByMriRequest,
    deleteScanPrice,
} from "../controllers/scanPrice.controller.js";

const router = express.Router();

// CRUD routes
router.post("/", createScanPrice);           // Create
router.get("/", getAllScanPrices);          // Read all
router.get("/:id", getScanPriceById);       // Read one
router.put("/:id", updateScanPrice);        // Update
router.delete("/:id", deleteScanPrice);     // Delete


// New: Get scan prices for a specific MRI request
router.get("/mri-request/:mriRequestId", getScanPricesByMriRequest);

export default router;
