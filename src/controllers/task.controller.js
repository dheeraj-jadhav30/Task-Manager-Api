import taskModel from '../models/task.model.js'


export const createTask = async (req, res) => {
    try {
        const { title, description, priority, status, dueDate } = req.body

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "task title is required"
            })
        }

        const newTask = await taskModel.create({
            title: title.trim(),
            description,
            priority,
            status,
            dueDate,
            user: req.user._id
        })

        return res.status(201).json({
            message: "Task created successfully",
            task: newTask
        })
    } catch (err) {
        console.error("Create Task Error:", err)
        return res.status(500).json({
            message: err.message || "Internal server error"
        })
    }
}


export const getAlltasks = async (req , res) => {
    try{

        const tasks = await taskModel.find({
            user:req.user._id,
        }).sort({
            createdAt:-1
        })

        return res.status(200).json({
            message:"Task fetched successfully",
            count:tasks.length,
            tasks
        })

    }catch(err) {
        console.log("get all task error",err)

        return res.status(500).json({
            message:"internal server error"
        })
    }
}


export const getSingleTask = async (req , res) => {
    try{
        const id = req.params.id

        const task = await taskModel.findOne({
            _id:id ,
            user:req.user._id
        })


        if(!task) {
            return res.status(404).json({
                message:"Task not found"
            })
        }

        return res.status(200).json({
            message:"task fetched successfully",
            task
        })


    }catch(err) {
        if(err.name === 'CastError') {
            return res.status(400).json({
                message:"Invalid task id"
            })
        }

        console.log("get single task error", err)

        return res.status(500).json({
            message:"Internal server error"
        })
    }
}

export const updateTask = async ( req , res ) => {

    try{

        const id = req.params.id 

        const task = await taskModel.findOneAndUpdate({
            _id:id ,
            user:req.user._id
        },{
            $set:req.body
        },{
            runValidators:true ,
            returnDocument:"after"
        })

        if(!task) {
            return res.status(404).json({
                message:"task not found"
            })
        }

        return res.status(200).json({
            message:"Task updated successfully",
            task
        })



    }catch(err) {
        console.log("Update task error" , err)

        if(err.name === "CastError") {
            return res.status(400).json({
                message:"invalid task Id"
            })
        }

        return res.status(500).json({
            message: "Internal server error"
        })
    }
}


export const deleteTask = async (req, res) => {
    try {
        const id = req.params.id

        const task = await taskModel.findOneAndDelete({
            _id: id,
            user: req.user._id
        })

        if (!task) {
            return res.status(404).json({
                message: "task not found"
            })
        }

        return res.status(200).json({
            message: "task deleted successfully",
            deletedTaskId: task._id
        })
    } catch (err) {
        console.log("Delete task error", err)
        if (err.name === "CastError") {
            return res.status(400).json({ message: "Invalid task ID" })
        }
        return res.status(500).json({ message: "Internal server error" })
    }
}


