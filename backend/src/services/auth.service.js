import prisma from "../lib/prisma.js";

export const validateSession = async (sessionId) => {
    if (!sessionId) {
        return { valid: false };
    }

    const session = await prisma.session.findUnique({
        where: { id: sessionId },
        include: {
            user: {
                include: {
                    role: true,
                },
            },
        },
    });

    if (!session || session.expiresAt < new Date()) {
        return { valid: false };
    }

    const { passwordHash, ...safeUser } = session.user;

    return {
        valid: true,
        user: safeUser,
    };
};
