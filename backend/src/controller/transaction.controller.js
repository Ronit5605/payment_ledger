const transcationModel=require("../models/transaction.model.js")
const LedgerModel=require("../models/ledger.model.js")
const emailService=require("../services/email.service.js")
const accountModel = require("../models/account.model.js")
const transactionModel = require("../models/transaction.model.js")
const userModel = require("../models/user.model.js")
const mongoose=require('mongoose')

/**
 * - Create a new transaction
 * THE 10-STEP TRANSFER FLOW:
     * 1. Validate request
     * 2. Validate idempotency key
     * 3. Check account status
     * 4. Derive sender balance from ledger
     * 5. Create transaction (PENDING)
     * 6. Create DEBIT ledger entry
     * 7. Create CREDIT ledger entry
     * 8. Mark transaction COMPLETED
     * 9. Commit MongoDB session
     * 10. Send email notification
 */

async function createTransaction(req,res){

    /* 1. Validate request*/
    const {fromAccount,toAccount,amount,idempotencyKey}=req.body
    if(!fromAccount||!toAccount||!amount||!idempotencyKey){
        return res.status(400).json({
            message:"accounts main details are required"
        })
    }

    if(!mongoose.Types.ObjectId.isValid(fromAccount)||!mongoose.Types.ObjectId.isValid(toAccount)){
        return res.status(400).json({
            message:"valid account ids are required"
        })
    }

    const transferAmount=Number(amount)
    if(!transferAmount||transferAmount<=0){
        return res.status(400).json({
            message:"valid amount is required"
        })
    }

    const fromUserAccount =await accountModel.findOne({
        _id:fromAccount,
        user:req.user._id
    })
    const toUserAccount =await accountModel.findOne({
        _id:toAccount,
    })

    if(!fromUserAccount||!toUserAccount){
        return res.status(400).json({
            message:"valid account is required"
        })
    }

    if(fromUserAccount._id.equals(toUserAccount._id)){
        return res.status(400).json({
            message:"source and destination accounts must be different"
        })
    }

    const isCashFundedTransfer = req.user.systemUser === true

    /* 2. Validate idempotency key*/

    const isTransactionAlreadyExists=await transactionModel.findOne({
        idempotencyKey: idempotencyKey

    })

    if(isTransactionAlreadyExists){
        if(isTransactionAlreadyExists.status==="COMPLETED"){
            return res.status(200).json({
                message:"Transaction already done",
                transaction: isTransactionAlreadyExists
            })
        }
        if(isTransactionAlreadyExists.status==="PENDING"){
            return res.status(200).json({
                message:"Transaction is in the process",
            })
        }
        if(isTransactionAlreadyExists.status==="FAILED"){
            return res.status(500).json({
                message:"Transaction failed, try again",
                transaction: isTransactionAlreadyExists
            })
        }
        if(isTransactionAlreadyExists.status==="REVERSED"){
            return res.status(200).json({
                message:"Transaction already done",
            })
        }
    }
    /* 3. Check account status*/

    if(fromUserAccount.status!=="ACTIVE"||toUserAccount.status!=="ACTIVE"){
        return res.status(200).json({
            message:"From account or touser account is frozen"
        })
    }

    /* 4. Derive sender balance from ledger*/

    if(!isCashFundedTransfer){
        const balance=await fromUserAccount.getBalance()

        const availableBalance=Array.isArray(balance) ? balance[0]?.balance || 0 : balance

        if(availableBalance<transferAmount){
            return res.status(400).json({
                message:"user have not sufficient funds"
            })
        }
    }
    
     let transaction;
    try {


        /**
         * 5. Create transaction (PENDING)
         */
        const session = await mongoose.startSession()
        session.startTransaction()

        transaction = (await transactionModel.create([ {
            fromAccount,
            toAccount,
            amount: transferAmount,
            idempotencyKey,
            status: "PENDING"
        } ], { session }))[ 0 ]

        if(!isCashFundedTransfer){
            await LedgerModel.create([ {
                account: fromAccount,
                amount: transferAmount,
                transaction: transaction._id,
                type: "DEBIT"
            } ], { session })
        }

        await (() => {
            return new Promise((resolve) => setTimeout(resolve, 15 * 1000));
        })()

        const creditLedgerEntry = await LedgerModel.create([ {
            account: toAccount,
            amount: transferAmount,
            transaction: transaction._id,
            type: "CREDIT"
        } ], { session })

        await transactionModel.findOneAndUpdate(
            { _id: transaction._id },
            { status: "COMPLETED" },
            { session }
        )


        await session.commitTransaction()
        session.endSession()
    } catch (error) {

        return res.status(400).json({
            message: "Transaction is Pending due to some issue, please retry after sometime",
        })

    }
    // 10. Send email notification

    await emailService.sendTransactionEmail(req.user.email, req.user.name, transferAmount, toAccount)

    return res.status(201).json({
        message: "Transaction completed successfully",
        transaction: transaction
    })
}



async function createInitialFundsTransaction(req,res) {
    const {toAccount,amount,idempotencyKey}=req.body
    console.log(req.body);
    if(!toAccount||!amount||!idempotencyKey){
        return res.status(200).json({
            message:"toAccount,amount and idempotencykeyare not found"
        })
    }

    const toUserAccount=await accountModel.findOne({
        _id:toAccount
    })

    if(!toUserAccount){
        return res.status(400).json({
            message:"invalid user"
        })
    }
    const systemUser = await userModel.findOne({
    systemUser: true
}).select("+systemUser");

if (!systemUser) {
    return res.status(404).json({
        message: "System user not found"
    });
}

const fromUserAccount = await accountModel.findOne({
    user: systemUser._id
});

if (!fromUserAccount) {
    return res.status(404).json({
        message: "System account not found"
    });
}

    if(!fromUserAccount){
        return res.status(400).json({
            message:"system user account not found"
        })
    }

    const session=await mongoose.startSession()
    session.startTransaction()

    const transaction = new transactionModel({
        fromAccount: fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status: "PENDING"
    })

    const creditLedgerEntry = await LedgerModel.create([ {
        account: toAccount,
        amount: amount,
        transaction: transaction._id,
        type: "CREDIT"
    } ], { session })

    transaction.status="COMPLETED"
    await transaction.save({session})

    await session.commitTransaction()
    session.endSession()
    return res.status(200).json({
        message:"initial funds completed",
        transaction:transaction
    })
}


module.exports={
    createTransaction,
    createInitialFundsTransaction
}
