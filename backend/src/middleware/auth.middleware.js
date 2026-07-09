const userModel=require("../models/user.model.js")
const jwt=require("jsonwebtoken")

async function authMiddleware(req,res,next){
    const token=req.cookies.token||req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(401).json({
            message:"unauthorized access, token is missing"
        })

    }
    try{
        const decoded=jwt.verify(token,process.env.JWT_SECRET)
        const user=await userModel.findById(decoded.userId).select("+systemUser")
        req.user=user
        return next()

    }catch(err){
        return res.status(401).json({
            message:"unaothorized access, token is invalid"
        })
    }
}

async function authSystemUserMiddleware(req,res,next){
    const token=req.cookies.token||req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(401).json({
            message:"unathorized access found"
        })
    }

    try{
        const decoded=jwt.verify(token,process.env.JWT_SECRET)
        const user=await userModel.findById(decoded.userId).select("+systemUser")

        if(!user||!user.systemUser){
            return res.status(403).json({
                message:"forrbidden access"
            })
        }
        req.user=user
        return next()
    }
    catch(error){
        return res.status(401).json({
            message:"token is unauthorized"
        })
    }
}

module.exports={
    authMiddleware,
    authSystemUserMiddleware
}
