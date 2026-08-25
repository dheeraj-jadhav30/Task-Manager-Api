import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
    username:{
        type:String ,
        required:[true , "username is required"] ,
        trim:true ,
        unique:true
    },
    email:{
        type:String ,
        required:[true , "email is required"],
        unique:true
    }
    ,
    password:{
        type:String ,
        required:[true , "password is required"] ,
        minlength:[6 , "password atleast consist of 6 letters"],
        select:false
    },

})


const userModel = mongoose.model("User" , userSchema) 


export default userModel 

