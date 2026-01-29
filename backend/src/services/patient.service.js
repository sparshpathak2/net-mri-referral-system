import prisma from "../lib/prisma.js";
import { nanoid } from "nanoid";

/**
 * Create a new patient
 */
export const createPatientService = async (payload) => {
    const { name, phone, altPhone, email, uhid, gender, age, address, city, state, pincode, userId } = payload;

    if (!name || !phone) {
        throw new Error("Patient name and phone are required");
    }

    // Check if patient with same phone or uhid exists
    const existing = await prisma.patient.findFirst({
        where: {
            OR: [
                { phone },
                ...(uhid ? [{ uhid }] : []),
            ],
        },
    });

    if (existing) {
        throw new Error("Patient already exists with this phone or UHID");
    }

    const patient = await prisma.patient.create({
        data: {
            id: nanoid(12),
            name,
            phone,
            altPhone,
            email,
            uhid,
            gender,
            age,
            address,
            city,
            state,
            pincode,
            userId,
        },
    });

    return patient;
};

/**
 * Get patient by ID
 */
export const getPatientByIdService = async (id) => {
    const patient = await prisma.patient.findUnique({ where: { id } });
    if (!patient) throw new Error("Patient not found");
    return patient;
};

/**
 * Get patient by phone or UHID
 */
export const getPatientByPhoneOrUhidService = async ({ phone, uhid }) => {
    const patient = await prisma.patient.findFirst({
        where: {
            OR: [
                ...(phone ? [{ phone }] : []),
                ...(uhid ? [{ uhid }] : []),
            ],
        },
    });

    return patient || null;
};

/**
 * Update patient by ID
 */
export const updatePatientService = async (id, payload) => {
    // Check if patient exists
    const existing = await prisma.patient.findUnique({ where: { id } });
    if (!existing) throw new Error("Patient not found");

    const updatedPatient = await prisma.patient.update({
        where: { id },
        data: payload,
    });

    return updatedPatient;
};

/**
 * Delete patient by ID
 */
export const deletePatientService = async (id) => {
    const existing = await prisma.patient.findUnique({ where: { id } });
    if (!existing) throw new Error("Patient not found");

    await prisma.patient.delete({ where: { id } });
    return true;
};
