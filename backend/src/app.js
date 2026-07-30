const express=require("express")
const cookie=require("cookie-parser")
const cookieParser = require("cookie-parser")
const cors = require("cors");




const authRouter=require("./router/auth.router.js")
const accountRouter=require("./router/account.router.js")
const transactionRoutes=require("./router/transaction.routes.js")
const ledgerRouter=require("./router/ledger.router.js")

const app=express()
app.use(
  cors({ 
    origin: [
      "http://localhost:5173",
      "https://payment-ledger-3xlt.vercel.app/"
    ],
    credentials: true
  })
);
app.use(express.json())
app.use(cookieParser())
app.use("/api/auth",authRouter)
app.use("/api/accounts",accountRouter)
app.use("/api/transaction",transactionRoutes) 
app.use("/api/ledger",ledgerRouter)

app.use((err, req, res, next) => {
    console.error(err)
    return res.status(500).json({
        message: err.message || "Internal server error"
    })
})


module.exports = app
