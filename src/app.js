import express from 'express';
import cors from "cors";
import authRoutes from "./routes/auth.routes.js"
import { authenticate } from './middleware/auth.middleware.js';
import transactionRoutes from "./routes/transaction.routes.js"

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


export default app;