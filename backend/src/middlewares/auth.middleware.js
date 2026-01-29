import axios from "axios";
import { verifySession } from "../controllers/auth.controller.js";
import { validateSession } from "../services/auth.service.js";

export const authMiddleware = async (req, res, next) => {

    // ✅ Always allow preflight
    if (req.method === "OPTIONS") {
        return next();
    }

    const publicRoutes = ["/login", "/signup", "/request-otp", "/verify-otp"];

    // allow login/signup requests without session
    // if (publicRoutes.includes(req.path)) return next();
    if (publicRoutes.some(route => req.path.endsWith(route))) {
        return next();
    }

    const sessionId = req.cookies?.sessionId;

    if (!sessionId) {
        return res.status(401).json({ message: "Unauthorized: No session" });
    }

    try {
        // const response = await axios.post(
        //     `${process.env.MRI_REQUEST_SERVICE_URL}/api/auth/verify-session`,
        //     // { sessionId },
        //     {},
        //     {
        //         headers: {
        //             Cookie: req.headers.cookie, // ✅ forward cookies
        //         },
        //     }
        // );

        const response = await validateSession(sessionId);

        const { valid, user } = response;

        if (!valid || !user) {
            return res.status(401).json({ message: "Invalid session" });
        }

        req.user = user;

        // console.log("user in req at auth:", req.user)

        req.headers["x-user-id"] = user.id;
        req.headers["x-user-name"] = user.name;
        req.headers["x-user-role"] = user.role?.name || "GUEST"; // ✅ single role
        // req.headers["x-dealer-id"] = user.dealerId || null; // ✅ if dealer linked

        next();
    } catch (error) {
        console.error("Auth middleware error:", error.message);
        return res.status(401).json({ message: "Auth check failed" });
    }
};
