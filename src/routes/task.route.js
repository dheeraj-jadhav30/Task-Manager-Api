import express from 'express' 
import authMiddleware from '../middlewares/auth.middleware.js'
import * as taskController from '../controllers/task.controller.js'


const taskRouter = express.Router() 

taskRouter.use(authMiddleware)



taskRouter.post('/' ,taskController.createTask )

taskRouter.get('/' , taskController.getAlltasks)

taskRouter.get('/:id' , taskController.getSingleTask)

taskRouter.patch('/:id' , taskController.updateTask)

taskRouter.delete('/:id' , taskController.deleteTask)



export default taskRouter