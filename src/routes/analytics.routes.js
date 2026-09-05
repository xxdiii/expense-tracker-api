import express from "express";
import { getSummary, getCategories, getMonthlySummary } from "../controllers/analytics.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/summary",authenticate,getSummary);
router.get("/categories",authenticate,getCategories);
router.get("/monthly",authenticate,getMonthlySummary);

export default router;