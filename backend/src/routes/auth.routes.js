import express from "express";
import { login, logout, sendLoginOtp, signup, verifyLoginOtp, verifySession } from "../controllers/auth.controller.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/request-otp", sendLoginOtp);
router.post("/verify-otp", verifyLoginOtp);
// router.post("/login", login);
router.post("/logout", logout);
router.post("/verify-session", verifySession);

export default router;
