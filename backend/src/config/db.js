const mongoose=require("mongoose")

async function connectToDB(){
    await mongoose.connect(process.env.MONGO_URI)
    .then(()=>{
        console.log("db connected")
    })
    .catch(err=>{
        console.log("error on connecting")
        console.error(err)
        process.exit(1)
    })
}

module.exports= connectToDB;