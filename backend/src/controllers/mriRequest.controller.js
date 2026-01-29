import * as mriRequestService from "../services/mriRequest.service.js";
import prisma from "../lib/prisma.js";
import path from "path";
import { uploadToS3 } from "../lib/uploadToS3.js";
import { nanoid } from "nanoid";

export const createMRIRequest = async (req, res) => {
    try {
        const {
            patientUhid,
            patientName,
            patientPhone,
            patientAltPhone,
            patientEmail,
            patientAddress,
            city,
            state,
            pincode,
            // mriType,
            scans,
            notes,
        } = req.body;


        console.log("mriType at createMRIRequest:", scans)

        // ✅ Normalize MRI scans
        // const scans = Array.isArray(mriType)
        //     ? mriType
        //     : typeof mriType === "string"
        //         ? [mriType]
        //         : [];

        // if (scans.length === 0) {
        //     throw new Error("At least one MRI scan must be selected");
        // }

        const scanPriceIds = Array.isArray(scans)
            ? scans
            : typeof scans === "string"
                ? [scans]
                : [];

        if (scanPriceIds.length === 0) {
            throw new Error("At least one MRI scan must be selected");
        }


        // ✅ Handle prescriptions safely (multer)
        let prescriptions = [];
        if (Array.isArray(req.files)) {
            prescriptions = req.files;
        } else if (req.files?.prescriptions) {
            prescriptions = req.files.prescriptions;
        }

        const result = await prisma.$transaction(async (tx) => {
            // 1️⃣ Create MRI Request + Patient + Scans
            const mriRequest = await mriRequestService.createMRIRequestService({
                patientUhid,
                patientName,
                patientPhone,
                patientAltPhone,
                patientEmail,
                patientAddress,
                city,
                state,
                pincode,

                scans: scanPriceIds,
                notes,

                referredByDoctorId: req.user.id,
                referredByDoctorName: req.user.name,

                user: req.user,
                tx,
            });

            // 2️⃣ Upload prescriptions
            for (const file of prescriptions) {
                const ext = path.extname(file.originalname);
                const key = `prescriptions/${mriRequest.id}/${Date.now()}-${nanoid()}${ext}`;

                const fileUrl = await uploadToS3({
                    buffer: file.buffer,
                    key,
                    mimetype: file.mimetype,
                });

                await tx.prescription.create({
                    data: {
                        id: nanoid(12),
                        mriRequestId: mriRequest.id,
                        uploadedById: req.user.id,
                        fileUrl,
                        fileType: file.mimetype,
                        name: file.originalname,
                    },
                });
            }

            return mriRequest;
        });

        return res.status(201).json({
            success: true,
            data: result,
        });
    } catch (err) {
        console.error("Create MRI Request Error:", err);
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }
};


export const createQuickMRIRequest = async (req, res) => {
    try {
        let prescriptions = [];

        if (Array.isArray(req.files)) {
            prescriptions = req.files;
        } else if (req.files?.prescriptions) {
            prescriptions = req.files.prescriptions;
        }

        if (!prescriptions.length) {
            throw new Error("At least one prescription is required");
        }

        const result = await prisma.$transaction(async (tx) => {
            // 1️⃣ Create quick MRI request
            const mriRequest =
                await mriRequestService.createQuickMRIRequestService({
                    user: req.user,
                    tx,
                });

            // 2️⃣ Upload prescriptions
            for (const file of prescriptions) {
                const ext = path.extname(file.originalname);
                const key = `prescriptions/${mriRequest.id}/${Date.now()}-${nanoid()}${ext}`;

                const fileUrl = await uploadToS3({
                    buffer: file.buffer,
                    key,
                    mimetype: file.mimetype,
                });

                await tx.prescription.create({
                    data: {
                        id: nanoid(12),
                        mriRequestId: mriRequest.id,
                        uploadedById: req.user.id,
                        fileUrl,
                        fileType: file.mimetype,
                        name: file.originalname,
                    },
                });
            }

            return mriRequest;
        });

        res.status(201).json({ success: true, data: result });
    } catch (err) {
        console.error("Create Quick MRI Request Error:", err);
        res.status(400).json({ success: false, message: err.message });
    }
};

export const getMRIRequests = async (req, res) => {
    try {
        const filters = req.query.filters ? JSON.parse(req.query.filters) : {};
        const data = await mriRequestService.getMRIRequests({
            user: req.user,
            filters,
        });

        return res.status(200).json({
            success: true,
            count: data.length,
            data,
        });
    } catch (err) {
        console.error("Get MRI Requests Error:", err);
        return res.status(500).json({ success: false, message: err.message || "Internal error" });
    }
};


export const getMRIRequestById = async (req, res) => {
    try {
        const { id } = req.params;

        const data = await mriRequestService.getMRIRequestById({
            id,
            user: req.user,
        });

        return res.status(200).json({ success: true, data });
    } catch (err) {
        console.error("Get MRI Request By ID Error:", err);
        return res.status(403).json({ success: false, message: err.message || "Access denied or not found" });
    }
};


export const assignMRIRequest = async (req, res) => {
    try {
        const data = await mriRequestService.assignMRIRequest(
            req.params.id,
            req.body,
            req.user
        );
        return res.status(200).json({ success: true, data });
    } catch (err) {
        console.error(err);
        return res.status(400).json({ success: false, message: err.message });
    }
};

export const updateMRIRequestStatus = async (req, res) => {
    try {
        const data = await mriRequestService.updateMRIRequestStatus(
            req.params.id,
            req.body,
            req.user
        );
        return res.status(200).json({ success: true, data });
    } catch (err) {
        console.error(err);
        return res.status(400).json({ success: false, message: err.message });
    }
};

export const updateMRIRequest = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({ success: false, message: "MRI request ID is required" });
        }

        const body = req.body || {};

        // ----------------------------
        // File extraction
        // ----------------------------
        let prescriptions = [];
        let reports = [];

        if (req.files) {
            if (Array.isArray(req.files)) {
                prescriptions = req.files;
            } else {
                prescriptions = req.files.prescriptions || [];
                reports = req.files.reports || [];
            }
        }

        // ----------------------------
        // Split patient vs MRI fields
        // ----------------------------
        const patientFields = [
            "patientName",
            "patientPhone",
            "patientAltPhone",
            "patientEmail",
            "patientAddress",
            "patientAge",
            "patientGender",
            "city",
            "state",
        ];

        const patientUpdates = {};
        const updates = {};

        for (const key in body) {
            if (patientFields.includes(key)) patientUpdates[key] = body[key];
            else updates[key] = body[key];
        }

        // ----------------------------
        // Deleted IDs
        // ----------------------------
        const deletedPrescriptionIds = Array.isArray(body.deletedPrescriptionIds)
            ? body.deletedPrescriptionIds
            : JSON.parse(body.deletedPrescriptionIds || "[]");

        const deletedReportIds = Array.isArray(body.deletedReportIds)
            ? body.deletedReportIds
            : JSON.parse(body.deletedReportIds || "[]");

        // ----------------------------
        // Transaction
        // ----------------------------
        const result = await prisma.$transaction(async (tx) => {
            const updatedRequest = await mriRequestService.updateMRIRequest({
                id,
                updates,
                patientUpdates,
                user: req.user,
                tx,
            });

            // ----------------------------
            // Upload prescriptions
            // ----------------------------
            for (const file of prescriptions) {
                const ext = path.extname(file.originalname);
                const key = `prescriptions/${id}/${Date.now()}-${nanoid()}${ext}`;

                const fileUrl = await uploadToS3({
                    buffer: file.buffer,
                    key,
                    mimetype: file.mimetype,
                });

                await tx.prescription.create({
                    data: {
                        id: nanoid(12),
                        mriRequestId: id,
                        uploadedById: req.user.id,
                        fileUrl,
                        fileType: file.mimetype,
                        name: file.originalname,
                    },
                });
            }

            if (deletedPrescriptionIds.length) {
                await tx.prescription.deleteMany({
                    where: { id: { in: deletedPrescriptionIds }, mriRequestId: id },
                });
            }

            if (deletedReportIds.length) {
                await tx.mRIReport.deleteMany({
                    where: { id: { in: deletedReportIds }, mriRequestId: id },
                });
            }

            for (const file of reports) {
                const ext = path.extname(file.originalname);
                const key = `reports/${id}/${Date.now()}-${nanoid()}${ext}`;

                const fileUrl = await uploadToS3({
                    buffer: file.buffer,
                    key,
                    mimetype: file.mimetype,
                });

                await tx.mRIReport.create({
                    data: {
                        id: nanoid(12),
                        mriRequestId: id,
                        uploadedById: req.user.id,
                        fileUrl,
                        fileType: file.mimetype,
                        name: file.originalname,
                    },
                });
            }

            return updatedRequest;
        });

        return res.status(200).json({ success: true, data: result });
    } catch (err) {
        // console.error("Update MRI Request Error:", err);
        return res.status(400).json({
            success: false,
            message: err.message || "Failed to update MRI request",
        });
    }
};


