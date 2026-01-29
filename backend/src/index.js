import express from "express";
import cors from "cors";
import "dotenv/config";
import cookieParser from "cookie-parser";
import { authMiddleware } from "./middlewares/auth.middleware.js";

import authRoutes from './routes/auth.routes.js';
import roleRoutes from './routes/role.routes.js';
import userRoutes from './routes/user.routes.js';
import patientRoutes from './routes/patient.routes.js';
import mriRequestRoutes from './routes/mriRequest.routes.js';
import appointmentRoutes from './routes/appointment.routes.js';
import mriRequestStatusRoutes from './routes/mriRequestStatus.routes.js';
import prescriptionRoutes from './routes/prescription.routes.js';
import reportRoutes from './routes/report.routes.js';
import scanPriceRoutes from './routes/scanPrice.routes.js';
scanPriceRoutes

const app = express();
const PORT = process.env.PORT || 3001;

/* ======================================================
   1️⃣ TRUST PROXY (if behind LB later)
   ====================================================== */
app.set("trust proxy", 1);

/* ======================================================
   2️⃣ CORS (Flutter-friendly)
   ====================================================== */
app.use(
    cors({
        origin: true, // Flutter mobile + Flutter web
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

/* ======================================================
   3️⃣ COOKIE PARSER
   ====================================================== */
app.use(cookieParser());

/* ======================================================
   4️⃣ BODY PARSERS
   ====================================================== */
app.use((req, res, next) => {
    const contentType = req.headers["content-type"] || "";
    if (contentType.startsWith("multipart/form-data")) return next();
    express.json({ limit: "10mb" })(req, res, next);
});

app.use(express.urlencoded({ extended: true }));

/* ======================================================
   5️⃣ REQUEST LOGGER (GLOBAL)
   ====================================================== */
app.use((req, res, next) => {
    const start = Date.now();

    res.on("finish", () => {
        const duration = Date.now() - start;
        const userId = req.user?.id || "anonymous";

        console.log(
            `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} → ${res.statusCode} (${duration}ms) | user=${userId}`
        );
    });

    next();
});

/* ======================================================
   6️⃣ HEALTH CHECK
   ====================================================== */
app.get("/health", (req, res) => {
    res.json({
        status: "Backend running ✅",
        timestamp: new Date().toISOString(),
    });
});

/* ======================================================
   7️⃣ AUTH (ALL APIs BELOW ARE PROTECTED)
   ====================================================== */
app.use(authMiddleware);

/* ======================================================
   8️⃣ ROUTES
   ====================================================== */


// Routes
app.use('/api/auth', authRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/users', userRoutes);
app.use('/api/mri-requests', mriRequestRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/mri-request-statuses', mriRequestStatusRoutes);
// app.use('/upload', uploadRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/reports', reportRoutes);
app.use("/api/scan-prices", scanPriceRoutes);

/* ======================================================
   9️⃣ 404 HANDLER
   ====================================================== */
app.use((req, res) => {
    res.status(404).json({
        error: "NOT_FOUND",
        message: "Route does not exist",
    });
});

/* ======================================================
   🔟 GLOBAL ERROR HANDLER
   ====================================================== */
app.use((err, req, res, next) => {
    console.error("🔥 Error:", err);

    res.status(err.status || 500).json({
        error: err.code || "INTERNAL_SERVER_ERROR",
        message: err.message || "Something went wrong",
    });
});

/* ======================================================
   🚀 START SERVER
   ====================================================== */
app.listen(PORT, "127.0.0.1", () => {
    console.log(`🚀 Backend running on http://127.0.0.1:${PORT}`);
});
