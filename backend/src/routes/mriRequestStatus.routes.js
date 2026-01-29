import express from "express";
import { getMRIRequestStatuses } from "../controllers/mriRequestStatus.controller.js";

const router = express.Router();

router.get("/", getMRIRequestStatuses);

export default router;