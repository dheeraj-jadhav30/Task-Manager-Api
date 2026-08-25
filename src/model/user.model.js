import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
    username:{
        type:String ,
        required:[true , "username is required"] ,
        trim:true 
    },
    email:{
        type:String ,
        required:[true , "email is required"]
    }
    ,
    password:{
        type:String ,
        required:[true , "password is required"] ,
    },

})


const userModel = mongoose.model("User" , userSchema) 


export default userModel 

