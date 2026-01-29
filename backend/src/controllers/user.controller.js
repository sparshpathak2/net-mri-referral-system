import { ROLES } from "../constants/constants.js";
import prisma from "../lib/prisma.js";
import { createUserService, deleteUserService } from "../services/user.service.js";
import bcrypt from "bcrypt";
import { nanoid } from "nanoid";
// import bcrypt from "bcryptjs";

export const createUser = async (req, res) => {
    const currentUser = req.user

    try {
        const user = await createUserService({ data: req.body, loggedinUser: currentUser });

        return res.status(201).json({ success: true, data: user });
    } catch (err) {
        return res.status(400).json({ success: false, message: err.message });
    }
};


// ✅ Get all users (with roles + responsibility summary)
export const getAllUsers = async (req, res) => {
    try {
        const [users, totalCount] = await Promise.all([
            prisma.user.findMany({
                select: {
                    id: true,
                    name: true,
                    phone: true,
                    email: true,
                    createdAt: true,
                    updatedAt: true,

                    role: true,

                    _count: {
                        select: {
                            referredMRIRequests: true,
                            examinedMRIRequests: true,
                            assignedMRIRequests: true,
                            patients: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: "desc",
                },
            }),

            prisma.user.count(),
        ]);

        return res.status(200).json({
            success: true,
            count: totalCount,
            data: users,
        });
    } catch (err) {
        console.error("getAllUsers error:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
};


// ✅ Get a single user by ID
export const getUserById = async (req, res) => {
    const { id } = req.params;

    try {
        const user = await prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                phone: true,
                email: true,
                createdAt: true,
                updatedAt: true,

                role: true,

                referredMRIRequests: {
                    include: {
                        patient: true,
                        appointment: true,
                    },
                    orderBy: { createdAt: "desc" },
                },

                examinedMRIRequests: {
                    include: {
                        patient: true,
                        reports: true,
                    },
                    orderBy: { createdAt: "desc" },
                },

                assignedMRIRequests: {
                    include: {
                        patient: true,
                        appointment: true,
                    },
                    orderBy: { createdAt: "desc" },
                },

                patients: true,
            },
        });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({
            success: true,
            data: user,
        });
    } catch (err) {
        console.error("getUserById error:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
};


// ✅ Update user by ID
export const updateUserById = async (req, res) => {
    const { id } = req.params;
    const { email, password, name, phone, role } = req.body;

    try {
        const existingUser = await prisma.user.findUnique({
            where: { id },
            include: { role: true },
        });

        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        // 1️⃣ Hash password only if provided
        let passwordHash = existingUser.passwordHash;
        if (password) {
            passwordHash = await bcrypt.hash(password, 10);
        }

        // 2️⃣ Validate role using constant
        let roleConnect;
        if (role) {
            if (!Object.values(ROLES).includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid role",
                });
            }

            const roleRecord = await prisma.role.findUnique({
                where: { name: role },
            });

            if (!roleRecord) {
                return res.status(400).json({
                    success: false,
                    message: `Role ${role} not seeded in DB`,
                });
            }

            roleConnect = { connect: { id: roleRecord.id } };
        }

        // 3️⃣ Update user
        const updatedUser = await prisma.user.update({
            where: { id },
            data: {
                email: email ?? existingUser.email,
                name: name ?? existingUser.name,
                phone: phone ?? existingUser.phone,
                passwordHash,
                ...(roleConnect && { role: roleConnect }),
            },
            include: {
                role: true,
            },
        });

        // 4️⃣ Strip passwordHash
        const { passwordHash: _, ...safeUser } = updatedUser;

        return res.status(200).json({
            success: true,
            data: safeUser,
        });
    } catch (err) {
        console.error("Update user error:", err);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// ✅ Delete user by ID
export const deleteUserById = async (req, res) => {
    try {
        const userId = req.params.id;

        const deletedUser = await deleteUserService(userId);

        return res.status(200).json({
            success: true,
            message: "User deleted successfully",
            data: deletedUser,
        });

    } catch (err) {
        return res.status(400).json({ success: false, message: err.message });
    }
};
