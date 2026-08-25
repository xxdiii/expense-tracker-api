import mongoose, { mongo } from "mongoose";

const transactionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        type: {
            type: String,
            enum: ["income","expense"],
            required: true,
        },
        amount: {
            type: Number,
            required: true,
            min: 0.01,
        },
        category: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },
        description: {
            type: String,
            trim: true
        },
        date: {
            type: Date,
            required: true
        }
    },
    {
        timestamps: true
    }
);

transactionSchema.index({ user: 1, date: -1 });

const Transaction = mongoose.model("Transaction",transactionSchema);

export default Transaction;
