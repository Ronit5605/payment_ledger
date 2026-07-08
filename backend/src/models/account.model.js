const mongoose=require("mongoose")
const LedgerModel=require("./ledger.model.js")
const accountSchema=new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
        required:[true,"account should be accociated with the user"],
        index:true,

    },
    name:{
        type:String,
        required:[true, "account name is required"],
        trim:true,
        minlength:[2, "account name must be at least 2 characters"],
        maxlength:[40, "account name cannot be more than 40 characters"]
    },
    normalizedName:{
        type:String,
        required:true,
        lowercase:true,
        trim:true
    },
    status:{
        type:String,
        enum:{
            values:["ACTIVE","FROZEN","CLOSED"],
            message:"Status can be either active, frozen or closed",
            
        },
        default:"ACTIVE"
    },
    currency:{
        type:String,
        required:[true, "currency is required for creating an account"],
        default:"INR"
    },


},{
    timestamps:true
})


accountSchema.index({user:1,status:1})
accountSchema.index(
    {user:1,normalizedName:1},
    {unique:true,partialFilterExpression:{normalizedName:{$type:"string"}}}
)

accountSchema.pre("validate", function(){
    if(this.name){
        this.name=this.name.trim()
        this.normalizedName=this.name.toLowerCase()
    }
})

accountSchema.methods.getBalance = async function(){
    const balanceData=await LedgerModel.aggregate([
        {$match :{account:this._id}},
        {
            $group:{
                _id:null,
                totalDebit:{
                    $sum:{
                        $cond:[{$eq:["$type","DEBIT"]},"$amount",0]
                    }
                },
                totalCredit:{
                    $sum:{
                        $cond:[{$eq:["$type","CREDIT"]},"$amount",0]
                    }
                }
            }
        },
        {
            $project:{
                _id:0,
                balance:{$subtract:["$totalCredit","$totalDebit"]}
            }
        }
    ])
    if(balanceData.length===0){
        return 0
    }
    return balanceData
}

const accountModel=mongoose.model("account",accountSchema)

module.exports=accountModel
