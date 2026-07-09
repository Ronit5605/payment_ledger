const express = require("express")
const ledgerController = require("../controller/ledger.controller.js")
const authMiddleware = require("../middleware/auth.middleware.js")

const router = express.Router()

router.get("/", authMiddleware.authMiddleware, ledgerController.getUserLedgerEntriesController)

module.exports = router
