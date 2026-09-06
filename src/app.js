import express from 'express'
import authRouter from './routes/auth.route.js'
import taskRouter from './routes/task.route.js'
import cookieParser from 'cookie-parser'

const app = express() 

app.use((req, res, next) => {
  const allowedOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    'http://localhost:4173',
    process.env.FRONTEND_URL
  ].filter(Boolean)

  const origin = req.headers.origin
  const isAllowed =
    allowedOrigins.includes(origin) ||
    (origin && (origin.endsWith('.vercel.app') || origin.endsWith('.onrender.com')))

  if (isAllowed) {
    res.setHeader('Access-Control-Allow-Origin', origin)
  }
  res.setHeader('Access-Control-Allow-Credentials', 'true')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204)
  }
  next()
})

app.use(express.json()) 
app.use(cookieParser())

app.use('/api/auth' , authRouter)
app.use('/api/tasks' , taskRouter)



export default app 