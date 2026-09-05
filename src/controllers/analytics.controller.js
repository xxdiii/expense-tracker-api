import mongoose from "mongoose";
import Transaction from "../models/Transaction.js";

export const getSummary = async (req,res,next)=>{
    try {
        const userId = new mongoose.Types.ObjectId(req.user.userId);

        const result = await Transaction.aggregate([
            {
                $match: {
                    user: userId
                }
            },
            {
                $group: {
                    _id: null,
                    totalIncome: {
                        $sum: {
                            $cond: [
                                {$eq: ["$type","income"]},
                                "$amount",
                                0
                            ]
                        }
                    },
                    totalExpense: {
                        $sum: {
                            $cond: [
                                {$eq: ["$type","expense"]},
                                "$amount",
                                0
                            ]
                        }
                    }
                }
            }
        ]);

        const totalExpense = result[0]?.totalExpense || 0;
        const totalIncome = result[0]?.totalIncome || 0;
        const balance = totalIncome-totalExpense;

        return res.status(200).json({
            totalIncome,
            totalExpense,
            balance
        });

    } catch (error) {
        next(error);
    }
};

export const getCategories = async (req,res)=>{
    try {
        const userId = new mongoose.Types.ObjectId(req.user.userId);

        const result = await Transaction.aggregate([
            {
                $match: {
                    user: userId,
                    type: "expense"
                }
            },{
                $group:{
                    _id: "$category",
                    total: {
                        $sum: "$amount"
                    }
                }
            },{
                $sort: {
                    total: -1
                }
            },{
                $project: {
                    _id: 0,
                    category: "$_id",
                    total: 1                   
                }
            }
        ]);

        return res.status(200).json({
            categories: result
        })

    } catch (error) {
        console.error("Get category error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

export const getMonthlySummary = async (req,res)=>{
    try {
        
        const userId = new mongoose.Types.ObjectId(req.user.userId);

        const result = await Transaction.aggregate([
            {
                $match: {
                    user: userId
                }
            },{
                $group: {
                    _id: {
                         year: { $year: "$date" },
                        month: { $month: "$date" }
                    },
                    totalIncome: {
                        $sum: {
                            $cond: [
                                {$eq: ["$type","income"]},
                                "$amount",
                                0
                            ]
                        }
                    },
                    totalExpense: {
                        $sum: {
                            $cond: [
                                {$eq: ["$type","expense"]},
                                "$amount",
                                0
                            ]
                        }
                    }

                }
            },{
                $sort: {
                     "_id.year": -1,
                    "_id.month": -1
                }
            },{
                $project: {
                    _id: 0,
                    month: "$_id",
                    totalIncome: 1,
                    totalExpense: 1,
                    balance: { $subtract: ["$totalIncome", "$totalExpense"]}
                }
            }
        ])

        return res.status(200).json({
            monthly: result
        })

    } catch (error) {
        console.error("Get monthly error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}