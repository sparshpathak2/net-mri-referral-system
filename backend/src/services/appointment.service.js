import prisma from "../lib/prisma.js";
import { nanoid } from "nanoid";

// Helper function to format Date to local datetime string
function formatToLocalDateTime(date) {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    const hours = String(date.getUTCHours()).padStart(2, '0');
    const minutes = String(date.getUTCMinutes()).padStart(2, '0');
    const seconds = String(date.getUTCSeconds()).padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
}

export const createAppointmentService = async (payload) => {
    const {
        mriRequestId,
        scheduledAt,
        amount = 0,
        discount = 0,
        billId,
        place,
    } = payload;

    if (!mriRequestId || !scheduledAt) {
        throw new Error("mriRequestId and scheduledAt are required");
    }

    // Parse the datetime string as UTC to avoid timezone conversion
    let scheduledDate;
    if (typeof scheduledAt === 'string') {
        const parts = scheduledAt.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})$/);

        if (parts) {
            // ✅ Construct Date in UTC using Date.UTC()
            scheduledDate = new Date(Date.UTC(
                parseInt(parts[1]), // year
                parseInt(parts[2]) - 1, // month (0-indexed)
                parseInt(parts[3]), // day
                parseInt(parts[4]), // hours
                parseInt(parts[5]), // minutes
                parseInt(parts[6])  // seconds
            ));
        } else {
            scheduledDate = new Date(scheduledAt);
        }
    } else {
        scheduledDate = new Date(scheduledAt);
    }

    console.log("=== BACKEND DATETIME DEBUG ===");
    console.log("Received scheduledAt:", scheduledAt);
    console.log("Parsed scheduledDate:", scheduledDate);
    console.log("UTC Hours:", scheduledDate.getUTCHours());
    console.log("UTC Minutes:", scheduledDate.getUTCMinutes());
    console.log("ISO String:", scheduledDate.toISOString());

    if (isNaN(scheduledDate.getTime())) {
        throw new Error("Invalid scheduledAt date");
    }

    return await prisma.$transaction(async (tx) => {
        // 0️⃣ If billId exists, ensure it's unique
        if (billId) {
            const existingBilling = await tx.billing.findUnique({
                where: { id: billId },
            });

            if (existingBilling) {
                throw new Error("Bill already exists with bill id");
            }
        }

        // 1️⃣ Ensure MRI Request exists
        const mriRequest = await tx.mRIRequest.findUnique({
            where: { id: mriRequestId },
        });

        if (!mriRequest) {
            throw new Error("MRI Request not found");
        }

        // 2️⃣ Create Appointment
        const appointment = await tx.appointment.create({
            data: {
                id: nanoid(12),
                mriRequest: {
                    connect: { id: mriRequestId },
                },
                place,
                scheduledAt: scheduledDate,
                examinedByDoctorId: mriRequest.examinedByDoctorId,
                examinedByDoctorName: mriRequest.examinedByDoctorName,
                assignedToId: mriRequest.assignedToId,
                assignedToName: mriRequest.assignedToName,
            },
        });

        console.log("Created appointment with scheduledAt:", appointment.scheduledAt);
        console.log("DB stored UTC hours:", appointment.scheduledAt.getUTCHours());
        console.log("DB stored ISO:", appointment.scheduledAt.toISOString());

        let billing = null;

        // 3️⃣ Create Billing ONLY if billId is provided
        if (billId) {
            const finalAmount = Math.max(amount - discount, 0);

            billing = await tx.billing.create({
                data: {
                    id: billId,
                    amount,
                    discount,
                    finalAmount,
                    appointment: {
                        connect: { id: appointment.id },
                    },
                },
            });
        }

        // 4️⃣ Update MRI Request status
        await tx.mRIRequest.update({
            where: { id: mriRequestId },
            data: {
                status: "APPOINTMENT_CONFIRMED",
            },
        });

        // ✅ Format the datetime to local string format (without Z)
        const formattedDate = formatToLocalDateTime(appointment.scheduledAt);

        console.log("Returning formatted date:", formattedDate);

        return {
            appointment: {
                ...appointment,
                scheduledAt: formattedDate,
            },
            billing,
        };
    });
};


export const updateAppointmentService = async (
    appointmentId,
    payload,
    user
) => {
    const {
        scheduledAt,
        place,
        examinedByDoctorId,
        assignedToId,
        status,
        billId,
        amount = 0,
        discount = 0,
    } = payload;

    if (
        !scheduledAt &&
        !place &&
        !examinedByDoctorId &&
        !assignedToId &&
        !status &&
        !billId
    ) {
        throw new Error("Nothing to update");
    }

    return await prisma.$transaction(async (tx) => {
        const existingAppointment = await tx.appointment.findUnique({
            where: { id: appointmentId },
            include: { billing: true },
        });

        if (!existingAppointment) {
            throw new Error("Appointment not found");
        }

        const updateData = {};

        // 1️⃣ Scheduled date (parsed as UTC to avoid timezone conversion)
        if (scheduledAt) {
            let parsedDate;
            if (typeof scheduledAt === 'string') {
                const parts = scheduledAt.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})$/);

                if (parts) {
                    // ✅ Use Date.UTC()
                    parsedDate = new Date(Date.UTC(
                        parseInt(parts[1]),
                        parseInt(parts[2]) - 1,
                        parseInt(parts[3]),
                        parseInt(parts[4]),
                        parseInt(parts[5]),
                        parseInt(parts[6])
                    ));
                } else {
                    parsedDate = new Date(scheduledAt);
                }
            } else {
                parsedDate = new Date(scheduledAt);
            }

            console.log("=== UPDATE DATETIME DEBUG ===");
            console.log("Received scheduledAt:", scheduledAt);
            console.log("Parsed to:", parsedDate);
            console.log("UTC Hours:", parsedDate.getUTCHours());
            console.log("ISO String:", parsedDate.toISOString());

            if (isNaN(parsedDate.getTime())) {
                throw new Error("Invalid scheduledAt date");
            }

            updateData.scheduledAt = parsedDate;

            if (
                parsedDate.getTime() !==
                existingAppointment.scheduledAt.getTime()
            ) {
                updateData.status = "RESCHEDULED";
            }
        }

        // 2️⃣ Place
        if (place) updateData.place = place;

        // 3️⃣ Examined By Doctor
        if (examinedByDoctorId) {
            const doctor = await tx.user.findUnique({
                where: { id: examinedByDoctorId },
            });
            if (!doctor) throw new Error("Examined doctor not found");

            updateData.examinedByDoctorId = doctor.id;
            updateData.examinedByDoctorName = doctor.name;
        }

        // 4️⃣ Assigned To
        if (assignedToId) {
            const assignedUser = await tx.user.findUnique({
                where: { id: assignedToId },
            });
            if (!assignedUser) throw new Error("Assigned user not found");

            updateData.assignedToId = assignedUser.id;
            updateData.assignedToName = assignedUser.name;
        }

        // 5️⃣ Manual status override
        if (status) {
            updateData.status = status;
        }

        // 6️⃣ 🔥 BILLING LOGIC
        let billing = existingAppointment.billing;

        if (billId) {
            // Check if billId already exists (and is not this appointment's bill)
            const existingBill = await tx.billing.findUnique({
                where: { id: billId },
            });

            if (
                existingBill &&
                existingBill.appointmentId !== appointmentId
            ) {
                throw new Error("Bill already exists with this billId");
            }

            const finalAmount = Math.max(amount - discount, 0);

            if (billing) {
                // 🔁 Update existing billing
                billing = await tx.billing.update({
                    where: { id: billing.id },
                    data: {
                        amount,
                        discount,
                        finalAmount,
                    },
                });
            } else {
                // ➕ Create new billing
                billing = await tx.billing.create({
                    data: {
                        id: billId,
                        amount,
                        discount,
                        finalAmount,
                        appointment: {
                            connect: { id: appointmentId },
                        },
                    },
                });
            }
        }

        const updatedAppointment = await tx.appointment.update({
            where: { id: appointmentId },
            data: updateData,
            include: {
                billing: true,
                mriRequest: true,
            },
        });

        console.log("Updated appointment scheduledAt:", updatedAppointment.scheduledAt);
        console.log("UTC Hours:", updatedAppointment.scheduledAt.getUTCHours());

        return {
            ...updatedAppointment,
            scheduledAt: formatToLocalDateTime(updatedAppointment.scheduledAt), // ✅ Return local format
        };
    });
};