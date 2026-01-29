// src/controllers/scanPrice.controller.js
import {
    createScanPriceService,
    deleteScanPriceService,
    getAllScanPricesService,
    getScanPriceByIdService,
    updateScanPriceService,
    getScanPricesByMriRequestService,
} from "../services/scanPrice.service.js";

/**
 * Create scan price
 */
export const createScanPrice = async (req, res) => {
    try {
        const { scanType, price } = req.body;

        const result = await createScanPriceService({ scanType, price });

        return res.status(201).json({
            success: true,
            message: "Scan price created successfully",
            data: result,
        });
    } catch (error) {
        console.error("Create Scan Price Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

/**
 * Get all scan prices
 */
export const getAllScanPrices = async (req, res) => {
    try {
        const result = await getAllScanPricesService();

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        console.error("Get All Scan Prices Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

/**
 * Get scan price by ID
 */
export const getScanPriceById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await getScanPriceByIdService(id);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        console.error("Get Scan Price By ID Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

/**
 * Update scan price
 */
export const updateScanPrice = async (req, res) => {
    try {
        const { id } = req.params;
        const { price } = req.body;

        const result = await updateScanPriceService({ id, price });

        return res.status(200).json({
            success: true,
            message: "Scan price updated successfully",
            data: result,
        });
    } catch (error) {
        console.error("Update Scan Price Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

/**
 * Delete scan price
 */
export const deleteScanPrice = async (req, res) => {
    try {
        const { id } = req.params;

        await deleteScanPriceService(id);

        return res.status(200).json({
            success: true,
            message: "Scan price deleted successfully",
        });
    } catch (error) {
        console.error("Delete Scan Price Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

/**
 * Get scan prices by MRI request
 */
export const getScanPricesByMriRequest = async (req, res) => {
    try {
        const { mriRequestId } = req.params;

        const result = await getScanPricesByMriRequestService(mriRequestId);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        console.error("Get Scan Prices By MRI Request Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
