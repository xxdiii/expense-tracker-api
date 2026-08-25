import express from 'express';
import cors from "cors";
import authRoutes from "./routes/auth.routes.js"
import { authenticate } from './middleware/auth.middleware.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
        message: "Expense Tracker API is running"
    });
});

app.use("/api/auth",authRoutes);

app.get("/api/protected", authenticate, (req, res) => {
    res.json({
        message: "You accessed a protected route",
        userId: req.user.userId
    });
});


export default app;