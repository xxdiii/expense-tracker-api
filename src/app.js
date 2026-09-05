import express from 'express';
import cors from "cors";
import authRoutes from "./routes/auth.routes.js"
import transactionRoutes from "./routes/transaction.routes.js"
import analyticsRoutes from "./routes/analytics.routes.js";
import { errorHandler } from './middleware/error.middleware.js';


const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
        message: "Expense Tracker API is running"
    });
});

app.use("/api/auth",authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/analytics", analyticsRoutes);

app.use(errorHandler)

export default app;