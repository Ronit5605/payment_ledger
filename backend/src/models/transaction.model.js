const mongoose=require("mongoose")

const transactionSchema= new mongoose.Schema({
    fromAccount:{
        type:mongoose.Schema.ObjectId,
        ref:"account",
        required:[true,"transcation must be associated with from account"],
        index: true
    },
    toAccount:{
        type:mongoose.Schema.ObjectId,
        ref:"account",
        required:[true,"transcation must be associated with to account"],
        index: true
    },
    status:{
        type:String,
        enum:{
            values:["PENDING","COMPLETED","FAILED","REVERSED"],
            message:"status can either be pending,completed,failed,reversed"
        },
        default:"PENDING"
    },
    amount:{
        type:Number,
        required:[true,"amount is required for creating transcation "],
        min:[0,"transcation amount cannot be negative"]
    },
    idempotencyKey:{
        type:String,
        required:[true,"idempotency key required"],
        index:true,
        unique:true,
    }

},{
    timestamps:true
})

const transactionModel=mongoose.model("transaction",transactionSchema)

module.exports=transactionModel 
