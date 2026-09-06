import jwt from 'jsonwebtoken' 
import userModel from '../models/user.model.js' 


const authMiddleware = async (req , res , next) => {
   try {
     let token = req.cookies?.token

     if (!token && req.headers?.authorization?.startsWith('Bearer ')) {
       token = req.headers.authorization.split(' ')[1]
     }

     if (!token) {
       return res.status(403).json({
         message: "you haven't register or login yet"
       })
     }

    const decoded = jwt.verify(token , process.env.JWT_SECRET)

    if(!decoded) {
        return res.status(400).json({
            message:"invalid token"
        })
    }

    const user = await userModel.findById(decoded.id)

    if(!user) {
        return res.status(409).json({
            message:"user not found"
        })
    }

    req.user = user 

    next()
    
   }catch(err) {
    if(err.name == "TokenExpiredError") {
        return res.status(401).json({
            message:"Unauthorized:token has expired"
        })
    }

    return res.status(401).json({
        message:"unauthorized:invalid token"
    })
   }
}


export default authMiddleware 