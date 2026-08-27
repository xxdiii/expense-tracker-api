import Transaction from "../models/Transaction.js";
import mongoose, { mongo } from "mongoose";

export const createTransaction = async (req,res)=>{
    try {
        
        const {type, amount, category, description, date } = req.body;

        if(!type || amount === undefined || !category || !date){
            return res.status(400).json({
                message: "Type, amount, category and date are required"
            });
        }

        if(!["income","expense"].includes(type)){
            return res.status(400).json({
                message: "Type must be either income or expense"
            });
        }

        if(typeof amount !=="number" || amount<=0){
            return res.status(400).json({
                message: "Amount should be a positive number"
            });
        }

        const transactionDate = new Date(date);

        if(Number.isNaN(transactionDate.getTime())){
            return res.status(400).json({
                message: "Invalid date"
            });
        }

        const transaction = await Transaction.create({
            user: req.user.userId,
            type,
            amount,
            category,
            description,
            date: transactionDate
        });

        return res.status(400).json({
            message: "Transaction created Successfully",
            transaction
        });

    } catch (error) {
        console.error("Create transaction error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

export const getTransactions = async (req,res)=>{
    try {
        const { type, category, search, from, to, minAmount, maxAmount} = req.query;

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        if(!Number.isInteger(page) || page<1){
            return res.status(400).json({
                message: "Page must be a positive intger"
            })
        }
        if(!Number.isInteger(limit) || limit<1 || limit>100){
            return res.status(400).json({
                message: "Limit must be an intger between 1 and 100"
            });
        }

        if(type && !["income","expense"].includes(type)){
            return res.status(400).json({
                message: "Type must be income or expense"
            })
        }

        const filter = {
            user: req.user.userId
        };

        if(type){
            filter.type = type;
        }

        if(category){
            filter.category=category.trim().toLowerCase();
        }

        if(search){
            filter.description = {
                $regex: search.trim(),
                $options: "i"
            };
        }

        if(from || to){
            let startDate;
            let endDate;
            filter.date={}

            if(from){
                startDate = new Date(`${from}T00:00:00.000Z`);

                if(Number.isNaN(startDate.getTime())){
                    return res.status(400).json({
                        message: "Invalid from date"
                    })
                }

                filter.date.$gte = startDate;
            }

            if(to){
                endDate = new Date(`${to}T23:59:59.999Z`);

                if(Number.isNaN(endDate.getTime())){
                    return res.status(400).json({
                        message: "Invalid to date"
                    })
                }

                filter.date.$lte = endDate;
            }

            if(startDate && endDate && startDate>endDate){
                return res.status(400).json({
                    message: "from date cannot be after to date"
                })
            }

        }

        if(minAmount !== undefined || maxAmount!== undefined ){
            filter.amount={}

            if(minAmount!== undefined){
                const minimum = Number(minAmount);

                if(!Number.isFinite(minimum) || minimum<0){
                    return res.status(400).json({
                        message: "Invalid minimum amount"
                    })
                }

                filter.amount.$gte = minimum;
            }

            if(maxAmount!== undefined){
                const maximum = Number(maxAmount);

                if(!Number.isFinite(maximum) || maximum<0){
                    return res.status(400).json({
                        message: "Invalid maximum amount"
                    })
                }

                filter.amount.$lte = maximum;
            }

            if(minAmount !== undefined && maxAmount!== undefined && Number(minAmount)>Number(maxAmount)){
                return res.status(400).json({
                    message: "Minimum amount cannot be greater than maximum amount"
                });
            }
        }

        const skip = (page-1)*limit;
        const total = await Transaction.countDocuments(filter)
        const totalPages = Math.ceil(total/limit);


        const transactions= await Transaction.find(filter).sort({date: -1}).skip(skip).limit(limit);

        return res.status(200).json({
            transactions,
            pagination: {
                page,
                limit,
                totalPages,
                total
            }
        });
    } catch (error) {
        console.error("Get transactions error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

export const getTransaction = async (req,res)=>{
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid transaction ID"
            });
        }

        const transaction = await Transaction.findOne({
            _id: id,
            user: req.user.userId
        });

        if(!transaction){
            return res.status(400).json({
                message: "Transaction not found"
            })
        }

        return res.status(200).json({
            transaction
        })


    } catch (error) {
        console.error("Get transaction error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

export const   updateTransaction = async (req,res)=>{
    try {
        const { id } = req.params;
    
        if(!mongoose.Types.ObjectId.isValid(id)){
            return res.status(400).json({
                message: "Invalid transaction Id"
            })
        }
    
        const { type, amount, category, description, date } = req.body;

        const allowedFields = [
            "type",
            "amount",
            "category",
            "description",
            "date"
        ];

        const providedFields = Object.keys(req.body);

        if(providedFields.length === 0){
            return res.status(400).json({
                message: "Atleast one field is required to update"
            })
        }

        const invalidFields = providedFields.filter(
            field => !allowedFields.includes(field)
        );

        if(invalidFields.length>0){
            return res.status(400).json({
                message: "Invalid field is present"
            })
        }

        //Validation 

        if(type !== undefined && !["income","expense"].includes(type)){
            return res.status(400).json({
                message: "Type must be either income or expense"
            });
        }

        if(amount!==undefined){
            if(typeof amount !=="number" || amount<=0){
                return res.status(400).json({
                    message: "Amount should be a positive number"
                });
            }
        }

        if (category !== undefined) {
            if (
                typeof category !== "string" ||
                !category.trim()
            ) {
                return res.status(400).json({
                    message: "Category must be a non-empty string"
                });
            }
        }

        if (
            description !== undefined &&
            typeof description !== "string"
        ) {
            return res.status(400).json({
                message: "Description must be a string"
            });
        }

        let transactionDate;

        if(date !== undefined){
            transactionDate = new Date(`${date}T00:00:00.000Z`);
            if(Number.isNaN(transactionDate.getTime())){
                return res.status(400).json({
                    message: "Invalid date"
                });
            }
        }

        const updates = {};

        if(type !== undefined){
            updates.type = type;
        }
        if(amount !== undefined){
            updates.amount = amount;
        }
        if(category !== undefined){
            updates.category = category.trim().toLowerCase();
        }
        if(description !== undefined){
            updates.description = description.trim();
        }
        if(date !== undefined){
            updates.date = date;
        }

        const transaction = await Transaction.findOneAndUpdate(
            {
                _id: id,
                user: req.user.userId
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if(!transaction){
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        return res.status(200).json({
            message: "Transaction updated successfully",
            transaction
        });

    } catch (error) {
        console.error("Update transaction error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }


}

export const deleteTransaction = async (req,res)=>{
    try {
        const { id } = req.params;

        if(!mongoose.Types.ObjectId.isValid(id)){
            return res.status(400).json({
                message: "Invalid transaction ID"
            });
        }

        const transaction = await Transaction.findOneAndDelete({
            _id: id,
            user: req.user.userId
        })

        if(!transaction){
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        return res.status(200).json({
            message: "Transaction deleted successfully"
        });

    } catch (error) {
        console.error("Delete transaction error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}