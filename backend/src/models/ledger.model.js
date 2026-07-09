const mongoose=require("mongoose")

const ledgerSchema=new mongoose.Schema({
    account:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'account',
        required:[true,"ledger must be associated with the account"],
        index:true,
        immutable:true,
    },
    amount:{
        type:Number,
        required:[true,"amount is required"],
        immutable:true,

    },
    transaction:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'transaction',
        required:[true,"ledger must be associated with the transcation"],
        index:true,
        immutable:true,
    },
    type:{
        type:String,
        enum:{
            values:["CREDIT","DEBIT"],
            message:"Type can be eithe credit or debit"
        },
        required:[true,"ledger type is required"],
        immutable:true,
    }
},{
    timestamps:true
})

function preventLedgerModification(){
    throw new Error("ledger entries immutable")
}
ledgerSchema.pre('findOneAndUpdate', preventLedgerModification)
ledgerSchema.pre('updateOne', preventLedgerModification)
ledgerSchema.pre('updateMany', preventLedgerModification)
ledgerSchema.pre('deleteOne', preventLedgerModification)
ledgerSchema.pre('remove', preventLedgerModification)
ledgerSchema.pre('deleteMany', preventLedgerModification)
ledgerSchema.pre('findOneAndDelete', preventLedgerModification)
ledgerSchema.pre('findOneAndReplace', preventLedgerModification)

const LedgerModel=mongoose.model("ledger",ledgerSchema)

module.exports=LedgerModel
