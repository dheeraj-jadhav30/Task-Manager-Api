import mongoose from 'mongoose' 


const taskSchema = new mongoose.Schema({
    title:{
        type:String ,
        required:[true , "Task title is required"] ,
        trim:true ,
        maxLength:[100 , "Title cannnot exceed 100 characters"]
    },
    description:{
        type:String ,
        trim:true ,
        maxLength:[1000 , "Description cannot exceed 1000 characters"]
    },
    status:{
        type:String ,
        enum:["Pending" , "in-progress" , "completed"],
        default:"pending"
    } ,
    priority:{
        type:String ,
        enum:["low","medium","high"],
        default:"medium"
    },
    dueDate:{
        type:Date ,
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:[true , "user is required"],
        index:true
    },
},{
    timestamps:true
})


const taskModel = mongoose.model("Task" , taskSchema)

export default taskModel