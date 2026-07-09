const LedgerModel = require("../models/ledger.model.js")
const accountModel = require("../models/account.model.js")
const transactionModel = require("../models/transaction.model.js")

async function getUserLedgerEntriesController(req, res) {
    const accounts = await accountModel.find({ user: req.user._id }).select("_id name currency")
    const accountIds = accounts.map((account) => account._id)
    const accountById = new Map(
        accounts.map((account) => [
            account._id.toString(),
            {
                _id: account._id,
                name: account.name,
                currency: account.currency
            }
        ])
    )

    const entries = await LedgerModel.find({ account: { $in: accountIds } })
        .sort({ _id: -1 })
        .limit(100)

    const transactionIds = entries.map((entry) => entry.transaction)
    const transactions = await transactionModel.find({ _id: { $in: transactionIds } })
        .select("_id fromAccount toAccount status amount")
    const transactionById = new Map(
        transactions.map((transaction) => [transaction._id.toString(), transaction])
    )

    const ledgerEntries = entries.map((entry) => ({
        _id: entry._id,
        account: accountById.get(entry.account.toString()) || entry.account,
        amount: entry.amount,
        transaction: transactionById.get(entry.transaction.toString()) || entry.transaction,
        type: entry.type,
        createdAt: entry.createdAt
    }))

    return res.status(200).json({
        ledgerEntries
    })
}

module.exports = {
    getUserLedgerEntriesController
}
