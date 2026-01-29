import bcrypt from "bcryptjs";
import prisma from "../lib/prisma.js";
import { Prisma } from "@prisma/client";
import { v4 as uuidv4 } from "uuid";
import { nanoid } from "nanoid";

import {
    setSessionCookie,
    clearSessionCookie,
} from "../utils/sessionCookie.utils.js";

import { generateOtp, hashOtp } from "../utils/otp.utils.js";
import { mailer } from "../lib/mailer.js";
import { validateSession } from "../services/auth.service.js";

export const sendLoginOtp = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required",
            });
        }

        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        const otp = generateOtp();
        const otpHash = hashOtp(otp);

        await prisma.emailOtp.create({
            data: {
                email,
                otpHash,
                expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 mins
            },
        });

        await mailer.sendMail({
            to: email,
            subject: "Your Login OTP",
            html: `<p>Your OTP is <b>${otp}</b>. Valid for 5 minutes.</p>`,
        });

        return res.status(200).json({
            success: true,
            message: "OTP sent to email",
        });
    } catch (error) {
        console.error("Send OTP error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to send OTP",
        });
    }
};

export const verifyLoginOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required",
            });
        }

        const otpRecord = await prisma.emailOtp.findFirst({
            where: {
                email,
                consumed: false,
                expiresAt: { gt: new Date() },
            },
            orderBy: { createdAt: "desc" },
        });

        if (!otpRecord) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired OTP",
            });
        }

        if (otpRecord.attempts >= 5) {
            return res.status(429).json({
                success: false,
                message: "Too many attempts",
            });
        }

        const isValid = otpRecord.otpHash === hashOtp(otp);

        if (!isValid) {
            await prisma.emailOtp.update({
                where: { id: otpRecord.id },
                data: { attempts: { increment: 1 } },
            });

            return res.status(400).json({
                success: false,
                message: "Invalid OTP",
            });
        }

        // Consume OTP
        await prisma.emailOtp.update({
            where: { id: otpRecord.id },
            data: { consumed: true },
        });

        const user = await prisma.user.findUnique({
            where: { email },
            include: { role: true },
        });

        const sessionId = uuidv4();
        const expiresAt = new Date(Date.now() + 1000 * 60 * 60);

        await prisma.session.create({
            data: {
                id: sessionId,
                userId: user.id,
                expiresAt,
            },
        });

        setSessionCookie(req, res, sessionId);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user,
        });
    } catch (error) {
        console.error("Verify OTP error:", error);

        return res.status(500).json({
            success: false,
            message: "OTP verification failed",
        });
    }
};

/**
 * LOGIN
 */
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({
            where: { email },
            include: { role: true },
        });

        if (!user || !user.passwordHash) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const sessionId = uuidv4();
        const expiresAt = new Date(Date.now() + 1000 * 60 * 60);

        await prisma.session.create({
            data: {
                id: sessionId,
                userId: user.id,
                expiresAt,
            },
        });

        setSessionCookie(req, res, sessionId);

        const { passwordHash, ...safeUser } = user;

        return res.json({
            message: "Login successful",
            user: safeUser,
        });
    } catch (err) {
        console.error("Login error:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
};


/**
 * LOGOUT
 */
export const logout = async (req, res) => {
    try {
        const sessionId = req.cookies?.sessionId;

        if (sessionId) {
            await prisma.session.deleteMany({
                where: { id: sessionId },
            });

            // ✅ CENTRALIZED COOKIE CLEAR
            clearSessionCookie(req, res);
        }

        return res.json({ message: "Logged out" });
    } catch (error) {
        console.error("Logout error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

/**
 * VERIFY SESSION
 */
// export const verifySession = async (req, res) => {
//     try {
//         const sessionId = req.cookies?.sessionId;
//         // const sessionId = req.body?.sessionId;

//         if (!sessionId) {
//             return res.json({ valid: false, message: "There is no session" });
//         }

//         const session = await prisma.session.findUnique({
//             where: { id: sessionId },
//             include: {
//                 user: {
//                     include: {
//                         role: true,
//                     },
//                 },
//             },
//         });

//         if (!session || session.expiresAt < new Date()) {
//             return res.json({ valid: false });
//         }

//         const { passwordHash, ...safeUser } = session.user;

//         return res.json({
//             valid: true,
//             user: safeUser,
//         });
//     } catch (error) {
//         console.error("VerifySession error:", error);
//         return res.status(500).json({
//             message: "Server error during session verification",
//         });
//     }
// };


export const verifySession = async (req, res) => {
    try {
        const sessionId = req.cookies?.sessionId;

        const result = await validateSession(sessionId);

        return res.json(result);
    } catch (error) {
        console.error("VerifySession error:", error);
        return res.status(500).json({
            message: "Server error during session verification",
        });
    }
};

/**
 * SIGNUP
 */
export const signup = async (req, res) => {
    try {
        const { email, password, name, role, phone } = req.body;

        if (!phone) {
            return res.status(400).json({
                success: false,
                field: "phone",
                message: "Phone is required",
            });
        }

        // ✅ PRE-CHECK email OR phone
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    { email },
                    { phone }
                ]
            },
            select: {
                email: true,
                phone: true,
            },
        });

        if (existingUser) {
            if (existingUser.email === email) {
                return res.status(409).json({
                    success: false,
                    errorType: "DUPLICATE_EMAIL",
                    field: "email",
                    message: "Email already registered",
                });
            }

            if (existingUser.phone === phone) {
                return res.status(409).json({
                    success: false,
                    errorType: "DUPLICATE_PHONE",
                    field: "phone",
                    message: "Phone already registered",
                });
            }
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const selectedRole = (role || "GUEST").toUpperCase();

        const roleRecord = await prisma.role.upsert({
            where: { name: selectedRole },
            update: {},
            create: {
                name: selectedRole,
            },
        });

        const newUser = await prisma.user.create({
            data: {
                email,
                phone,
                name,
                passwordHash: hashedPassword,
                role: {
                    connect: { id: roleRecord.id },
                },
            },
            include: { role: true },
        });

        const sessionId = uuidv4();
        const expiresAt = new Date(Date.now() + 1000 * 60 * 60);

        await prisma.session.create({
            data: {
                id: sessionId,
                userId: newUser.id,
                expiresAt,
            },
        });

        setSessionCookie(req, res, sessionId);

        const { passwordHash, ...safeUser } = newUser;

        return res.status(201).json({
            success: true,
            message: "Signup successful",
            user: safeUser,
        });

    } catch (error) {
        console.error("Signup error:", error);

        // ✅ FINAL SAFETY NET (race condition)
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            const field = error.meta?.target?.[0] || "unknown";

            return res.status(409).json({
                success: false,
                errorType: "PRISMA_UNIQUE_CONSTRAINT",
                code: error.code,
                field,
                message: `${field} already exists`,
            });
        }

        return res.status(500).json({
            success: false,
            errorType: "INTERNAL_SERVER_ERROR",
            message: "Internal server error",
        });
    }
};


