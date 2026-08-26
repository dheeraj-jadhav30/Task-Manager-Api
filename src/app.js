import express from 'express'
import authRouter from './routes/auth.route.js'
import taskRouter from './routes/task.route.js'
import cookieParser from 'cookie-parser'

const app = express() 

app.use(express.json()) 
app.use(cookieParser())

app.use('/api/auth' , authRouter)
app.use('/api/tasks' , taskRouter)



export default app 