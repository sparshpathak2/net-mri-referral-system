import path from "path";
import { nanoid } from "nanoid";
import prisma from "../lib/prisma.js";
import { uploadToS3 } from "../lib/uploadToS3.js";

export const createPrescription = async (req, res) => {
    try {
        const { mriRequestId, notes } = req.body;

        if (!req.file) {
            return res.status(400).json({ success: false, message: "No file uploaded" });
        }

        if (!mriRequestId) {
            return res.status(400).json({ success: false, message: "MRI Request ID required" });
        }

        const ext = path.extname(req.file.originalname);
        const key = `prescriptions/${mriRequestId}/${Date.now()}-${nanoid()}${ext}`;

        const fileUrl = await uploadToS3({
            buffer: req.file.buffer,
            key,
            mimetype: req.file.mimetype,
        });

        const prescription = await prisma.prescription.create({
            data: {
                id: nanoid(12),
                mriRequestId,
                fileUrl,
                notes: notes || null,
                uploadedById: req.user.id,
            },
        });

        return res.json({
            success: true,
            message: "Prescription uploaded successfully",
            data: prescription,
        });
    } catch (error) {
        console.error("Prescription upload error:", error);
        res.status(500).json({
            success: false,
            message: "Prescription upload failed",
            error: error.message,
        });
    }
};


export const getPrescriptionById = async (req, res) => {
    try {
        const { id } = req.params;

        const prescription = await prisma.prescription.findUnique({
            where: { id },
            include: {
                mriRequest: {
                    include: {
                        patient: true,
                    },
                },
            },
        });

        if (!prescription) {
            return res.status(404).json({
                success: false,
                message: "Prescription not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: prescription,
        });
    } catch (err) {
        console.error("Get Prescription By ID Error:", err);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch prescription",
        });
    }
};


export const getPrescriptionsByMRIRequest = async (req, res) => {
    try {
        const { mriRequestId } = req.params;

        const prescriptions = await prisma.prescription.findMany({
            where: { mriRequestId },
            orderBy: { createdAt: "desc" },
        });

        return res.status(200).json({
            success: true,
            count: prescriptions.length,
            data: prescriptions,
        });
    } catch (err) {
        console.error("Get Prescriptions By MRI Request Error:", err);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch prescriptions",
        });
    }
};


export const updatePrescription = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        if (!updates || Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No data to update",
            });
        }

        const prescription = await prisma.prescription.update({
            where: { id },
            data: updates,
        });

        return res.status(200).json({
            success: true,
            data: prescription,
        });
    } catch (err) {
        console.error("Update Prescription Error:", err);

        return res.status(400).json({
            success: false,
            message: err.message || "Failed to update prescription",
        });
    }
};


export const deletePrescription = async (req, res) => {
    try {
        const { id } = req.params;

        await prisma.prescription.delete({
            where: { id },
        });

        return res.status(200).json({
            success: true,
            message: "Prescription deleted successfully",
        });
    } catch (err) {
        console.error("Delete Prescription Error:", err);

        return res.status(400).json({
            success: false,
            message: err.message || "Failed to delete prescription",
        });
    }
};
