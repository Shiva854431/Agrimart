import express from "express";
import { sendOtpController, verifyOtpHandler } from "../controllers/otpLoginController.js";

const router = express.Router();

// Send OTP
router.post("/send", sendOtpController);

// Verify OTP
router.post("/verify", verifyOtpHandler);

export default router;
