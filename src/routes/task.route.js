import express from 'express' 
import authMiddleware from '../middlewares/auth.middleware.js'
import * as taskController from '../controllers/task.controller.js'
import {
  validateCreateTask,
  validateUpdateTask,
  validateTaskIdParam
} from '../validators/task.validator.js'

const taskRouter = express.Router() 

taskRouter.use(authMiddleware)

taskRouter.post('/', validateCreateTask, taskController.createTask)

taskRouter.get('/', taskController.getAlltasks)

taskRouter.get('/:id', validateTaskIdParam, taskController.getSingleTask)

taskRouter.patch('/:id', validateTaskIdParam, validateUpdateTask, taskController.updateTask)

taskRouter.delete('/:id', validateTaskIdParam, taskController.deleteTask)



export default taskRouter