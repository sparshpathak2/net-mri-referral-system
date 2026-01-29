import bcrypt from "bcrypt";
import prisma from "../lib/prisma.js";
import { nanoid } from "nanoid";

export const createUserService = async (data) => {
    const currentUser = data.loggedinUser;

    // 0. ✅ Authorization: only SUPER_ADMIN
    if (!currentUser || currentUser.role?.name !== "SUPER_ADMIN") {
        throw new Error("Only SUPER_ADMIN can create users");
    }

    const { role, password, phone, email, name } = data.data;

    // 1. Basic validation
    if (!phone) {
        throw new Error("Phone number is required");
    }

    if (!name) {
        throw new Error("Name is required");
    }

    // 2. Check phone uniqueness
    const existingByPhone = await prisma.user.findUnique({
        where: { phone },
        select: { id: true },
    });

    if (existingByPhone) {
        throw new Error("Phone number already exists");
    }

    // 3. Check email uniqueness (only if email provided)
    if (email) {
        const existingByEmail = await prisma.user.findUnique({
            where: { email },
            select: { id: true },
        });

        if (existingByEmail) {
            throw new Error("Email already exists");
        }
    }

    // 4. Lookup role by enum name (RoleType)
    const roleRecord = await prisma.role.findUnique({
        where: { name: role },
    });

    if (!roleRecord) {
        throw new Error("Invalid role");
    }

    // 5. Hash password (optional)
    const passwordHash = password
        ? await bcrypt.hash(password, 10)
        : null;

    // 6. Create user
    const newUser = await prisma.user.create({
        data: {
            id: nanoid(12),
            name,
            phone,
            email: email ?? null,
            passwordHash,

            role: {
                connect: { id: roleRecord.id },
            },
        },
        include: {
            role: true,
        },
    });

    // 7. Remove passwordHash before returning
    const { passwordHash: _, ...safeUser } = newUser;

    return safeUser;
};

export const deleteUserService = async (userId) => {
    // 1. Fetch user before deleting
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            role: true,
            referredMRIRequests: true,
            examinedMRIRequests: true,
            assignedMRIRequests: true,
        },
    });

    if (!user) {
        throw new Error("User not found");
    }

    const roleType = user.role.name; // RoleType enum

    // 2. Guard: prevent deleting doctors with active MRI dependencies
    if (
        roleType.startsWith("DOCTOR") &&
        (
            user.referredMRIRequests.length > 0 ||
            user.examinedMRIRequests.length > 0
        )
    ) {
        throw new Error(
            "Doctor cannot be deleted while linked MRI requests exist"
        );
    }

    // 3. Delete user
    const deletedUser = await prisma.user.delete({
        where: { id: userId },
    });

    return deletedUser;
};
