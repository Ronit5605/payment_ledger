const express=require("express")
const cookie=require("cookie-parser")
const cookieParser = require("cookie-parser")



const authRouter=require("./router/auth.router.js")
const accountRouter=require("./router/account.router.js")
const transactionRoutes=require("./router/transaction.routes.js")

const app=express()

app.use(express.json())
app.use(cookieParser())
app.use("/api/auth",authRouter)
app.use("/api/accounts",accountRouter)
app.use("/api/transaction",transactionRoutes) 


module.exports = app