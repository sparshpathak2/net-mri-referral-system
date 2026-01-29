import { nanoid } from "nanoid";
import prisma from "../lib/prisma.js";
import { createAppointmentService, updateAppointmentService } from "../services/appointment.service.js";

// create appointment
export const createAppointment = async (req, res) => {
    try {
        const {
            mriRequestId,
            scheduledAt,
            amount,
            discount,
            billId,
            place
        } = req.body;

        console.log("payload at createAppointment:", req.body)

        if (!mriRequestId || !scheduledAt) {
            return res.status(400).json({
                success: false,
                message: "mriRequestId and scheduledAt are required",
            });
        }

        const result = await createAppointmentService({
            mriRequestId,
            scheduledAt,
            amount,
            discount,
            billId,
            place
        });

        return res.status(201).json({
            success: true,
            message: "Appointment created successfully",
            data: result,
        });
    } catch (error) {
        console.error("Create Appointment Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to create appointment",
        });
    }
};


// get appointment by id
export const getAppointmentById = async (req, res) => {
    try {
        const { id } = req.params;

        const appointment = await prisma.appointment.findUnique({
            where: { id },
            include: {
                mriRequest: {
                    include: {
                        patient: true,
                    },
                },
                billing: true,
            },
        });

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found",
            });
        }

        return res.json({
            success: true,
            data: appointment,
        });
    } catch (err) {
        console.error("Get Appointment Error:", err);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// get appointment by mri request id
export const getAppointmentByMRIRequest = async (req, res) => {
    try {
        const { mriRequestId } = req.params;

        const appointment = await prisma.appointment.findUnique({
            where: { mriRequestId },
            include: {
                billing: true,
            },
        });

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found for this MRI request",
            });
        }

        return res.json({
            success: true,
            data: appointment,
        });
    } catch (err) {
        console.error("Get Appointment By MRI Request Error:", err);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// update appointment
// export const updateAppointment = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const { scheduledAt, status } = req.body;

//         if (!scheduledAt && !status) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Nothing to update",
//             });
//         }

//         const appointment = await prisma.appointment.update({
//             where: { id },
//             data: {
//                 ...(scheduledAt && { scheduledAt: new Date(scheduledAt) }),
//                 ...(status && { status }),
//             },
//             include: {
//                 mriRequest: true,
//                 billing: true,
//             },
//         });

//         return res.json({
//             success: true,
//             data: appointment,
//         });
//     } catch (err) {
//         console.error("Update Appointment Error:", err);
//         return res.status(400).json({
//             success: false,
//             message: err.message || "Failed to update appointment",
//         });
//     }
// };

// export const updateAppointment = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const { scheduledAt, status, place, examinedByDoctorId } = req.body;

//         if (!id) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Appointment id is required",
//             });
//         }

//         if (!scheduledAt && !status) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Nothing to update",
//             });
//         }

//         // 🔎 Check appointment exists
//         const existing = await prisma.appointment.findUnique({
//             where: { id },
//         });

//         if (!existing) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Appointment not found",
//             });
//         }

//         // 🧠 Build update payload safely
//         const updateData = {};

//         if (scheduledAt) {
//             const parsedDate = new Date(scheduledAt);
//             if (isNaN(parsedDate.getTime())) {
//                 return res.status(400).json({
//                     success: false,
//                     message: "Invalid scheduledAt date",
//                 });
//             }
//             updateData.scheduledAt = parsedDate;
//         }

//         if (status) {
//             updateData.status = status; // Prisma enum validation will handle invalid values
//         }

//         const appointment = await prisma.appointment.update({
//             where: { id },
//             data: updateData,
//             include: {
//                 mriRequest: true,
//                 billing: true,
//             },
//         });

//         return res.status(200).json({
//             success: true,
//             message: "Appointment updated successfully",
//             data: appointment,
//         });
//     } catch (err) {
//         console.error("Update Appointment Error:", err);

//         return res.status(500).json({
//             success: false,
//             message: err.message || "Failed to update appointment",
//         });
//     }
// };

export const updateAppointment = async (req, res) => {

    // console.log("req.user at updateAppointment", req.user)
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Appointment id is required",
            });
        }

        const updatedAppointment = await updateAppointmentService(
            id,
            req.body,
            req.user
        );

        return res.status(200).json({
            success: true,
            message: "Appointment updated successfully",
            data: updatedAppointment,
        });
    } catch (err) {
        console.error("Update Appointment Error:", err);
        return res.status(500).json({
            success: false,
            message: err.message || "Failed to update appointment",
        });
    }
};



// delete appointment
export const deleteAppointment = async (req, res) => {
    try {
        const { id } = req.params;

        await prisma.appointment.delete({
            where: { id },
        });

        return res.json({
            success: true,
            message: "Appointment deleted successfully",
        });
    } catch (err) {
        console.error("Delete Appointment Error:", err);
        return res.status(400).json({
            success: false,
            message: err.message || "Failed to delete appointment",
        });
    }
};
