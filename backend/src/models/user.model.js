const mongoose= require("mongoose")
const bcrypt =require("bcryptjs")
const userSchema=new mongoose.Schema({
    email:{
        type:String,
        required: [true,"email is required"],
        trim: true,
        lowercase: true,
        match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please fill a valid email address"
        ],
        unique: true
    },
    name:{
        type:String,
        required:[true,"name is required for creating user"]
    },
    password:{
        type:String,
        required:[true,"password is required"],
        minlength:[6,"password should be of min 6 length"],
        select: false
    },
    systemUser:{
        type:Boolean,
        default:false,
        immutable:true,
        select:false
    }
},{
    timestamps:true
})

userSchema.pre("save",async function(){
    if(!this.isModified("password")){
        return Next()
    }

    const hash = await bcrypt.hash(this.password,10)
    
    this.password=hash

})

userSchema.methods.comparePassword= async function(password){
    return await bcrypt.compare(password, this.password)
}


const userModel=mongoose.model("user",userSchema)

module.exports = userModel 