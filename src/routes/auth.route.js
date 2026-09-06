import express from 'express'
import * as authController from '../controllers/auth.controller.js'
import authMiddleware from '../middlewares/auth.middleware.js'
import { validateRegister, validateLogin } from '../validators/auth.validator.js'

const authRouter = express.Router() 


authRouter.post('/register', validateRegister, authController.register)

authRouter.post('/login', validateLogin, authController.login)

authRouter.post('/logout', authController.logout)

authRouter.get('/me', authMiddleware, authController.getMe)


export default authRouter