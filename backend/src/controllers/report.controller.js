import path from "path";
import { nanoid } from "nanoid";
import prisma from "../lib/prisma.js";
import { uploadToS3 } from "../lib/uploadToS3.js";

export const createReport = async (req, res) => {
    try {
        const { mriRequestId, reportType } = req.body;

        if (!req.file) {
            return res.status(400).json({ success: false, message: "No file uploaded" });
        }

        if (!mriRequestId) {
            return res.status(400).json({ success: false, message: "MRI Request ID required" });
        }

        const ext = path.extname(req.file.originalname);
        const key = `reports/${mriRequestId}/${Date.now()}-${nanoid()}${ext}`;

        const fileUrl = await uploadToS3({
            buffer: req.file.buffer,
            key,
            mimetype: req.file.mimetype,
        });

        const report = await prisma.report.create({
            data: {
                id: nanoid(12),
                mriRequestId,
                fileUrl,
                uploadedById: req.user.id,
            },
        });

        return res.json({
            success: true,
            message: "Report uploaded successfully",
            data: report,
        });
    } catch (error) {
        console.error("Report upload error:", error);
        res.status(500).json({
            success: false,
            message: "Report upload failed",
            error: error.message,
        });
    }
};


export const getReportById = async (req, res) => {
    try {
        const { id } = req.params;

        const report = await prisma.report.findUnique({
            where: { id },
            include: {
                mriRequest: true,
            },
        });

        if (!report) {
            return res.status(404).json({ success: false, message: "Report not found" });
        }

        return res.json({ success: true, data: report });
    } catch (err) {
        console.error("Get report error:", err);
        return res.status(500).json({ success: false, message: err.message });
    }
};


export const getReportsByMRIRequest = async (req, res) => {
    try {
        const { mriRequestId } = req.params;

        const reports = await prisma.report.findMany({
            where: { mriRequestId },
            orderBy: { createdAt: "desc" },
        });

        return res.json({
            success: true,
            count: reports.length,
            data: reports,
        });
    } catch (err) {
        console.error("Get reports by MRI request error:", err);
        return res.status(500).json({ success: false, message: err.message });
    }
};


export const updateReport = async (req, res) => {
    try {
        const { id } = req.params;
        const { notes } = req.body;

        const report = await prisma.report.update({
            where: { id },
            data: {
                notes,
            },
        });

        return res.json({
            success: true,
            data: report,
        });
    } catch (err) {
        console.error("Update report error:", err);
        return res.status(400).json({ success: false, message: err.message });
    }
};


export const deleteReport = async (req, res) => {
    try {
        const { id } = req.params;

        await prisma.report.delete({
            where: { id },
        });

        return res.json({
            success: true,
            message: "Report deleted successfully",
        });
    } catch (err) {
        console.error("Delete report error:", err);
        return res.status(400).json({ success: false, message: err.message });
    }
};