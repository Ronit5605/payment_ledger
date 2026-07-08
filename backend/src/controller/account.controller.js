const accountModel=require("../models/account.model.js")


async function createAccountController(req,res){
    const user=req.user
    const name=req.body.name?.trim()

    if(!name){
        return res.status(400).json({
            message:"Account name is required"
        })
    }

    if(name.length<2 || name.length>40){
        return res.status(400).json({
            message:"Account name must be between 2 and 40 characters"
        })
    }

    const normalizedName=name.toLowerCase()
    const existingAccount=await accountModel.findOne({
        user:user._id,
        normalizedName
    })

    if(existingAccount){
        return res.status(409).json({
            message:"You already have an account with this name"
        })
    }

    try{
        const account=await accountModel.create({
            user:user._id,
            name,
            normalizedName
        })   
        return res.status(201).json({
            account
        })
    }catch(error){
        if(error.code===11000){
            return res.status(409).json({
                message:"You already have an account with this name"
            })
        }
        throw error
    }

}

async function getUserAccountController(req,res){
    const accounts=await accountModel.find({user:req.user._id})

    return res.status(200).json({
        accounts
    })
}

async function getAccountBalanceController(req,res){
    const {accountId} = req.params
    const account=await accountModel.findOne({
        _id:accountId,
        user:req.user._id
    })

    if(!account){
        return res.status(404).json({
            message:"Account not found"
        })
    }

    if(req.user.systemUser){
        return res.status(200).json({
            accountId: account._id,
            balance: null,
            systemCash: true
        })
    }

    const balance=await account.getBalance();
    return res.status(200).json({
        accountId: account._id,
        balance: balance
    })
}


module.exports={
    createAccountController,
    getUserAccountController,
    getAccountBalanceController
}
