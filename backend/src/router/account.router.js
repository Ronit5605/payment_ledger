const express= require("express")
const accountController=require("../controller/account.controller.js")
const authMiddleware=require("../middleware/auth.middleware.js")



const router=express.Router()

router.post("/",authMiddleware.authMiddleware,accountController.createAccountController)
router.get("/", authMiddleware.authMiddleware, accountController.getUserAccountController)
router.get("/balance/:accountId", authMiddleware.authMiddleware, accountController.getAccountBalanceController)

module.exports=router 