import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import userModel from '../models/user.model.js'


export const register = async (req , res) => {
   try{
         const {username , email , password} = req.body 

    if(!username || !email || !password) {
        return res.status(400).json({
            message:"all fields required"
      })
    }

    if(password.length < 6) {
      return res.status(400).json({
            message:"password must be of 6 characters"
      })
    }

    const lowerCaseEmail = email.toLowerCase().trim() 

    const usernameTrimed = username.trim()

    const isUserAlreadyExists = await userModel.findOne({
      $or:[
            {email:lowerCaseEmail},
            {username:usernameTrimed}
      ]
    })

    if(!isUserAlreadyExists) {
      return res.status(409).json({
            message:isUserAlreadyExists.email === lowerCaseEmail 
            ?"email is already ergisterd":"username is already taken"
      })
    }

    const hashedPassword = await bcrypt.hash(password , 10) 

    const user = await userModel.create({
            username: trimmedUsername,
            email: normalizedEmail,
            password: hashedPassword
        })

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' } // Expires in 7 days
        )

        res.cookie("token" , token)

        return res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                createdAt: user.createdAt
            },
            token
        })


   }catch(err) {

      if(err.code == 11000) {
            return res.status(409).json({
                  message:"usernamoe or email is already exists"
            })
      }

      console.error("register err" , err) 

      return res.status(500)({
            messagge:"internal server error"
      })

   }
}


export const login = async ( req , res) => {
     try{
       const { email , password } = req.body 

      if(!email || !password) {
            return res.status(400).json ({
                  message:"please enter all fields"
            })
      }

      const finalEmail = email.toLowerCase().trim() 

      const user = await userModel.findOne({
            email:finalEmail
      }).select("+password")


      if(!user) {
            return res.status(401).json({
                  message:"invalid email or password"
            })
      }

      const isPasswordValid = await bcrypt.compare(password , user.password)

      if(!isPasswordValid) {
            return res.status(401).json({
                  message:"invalid email or Password"
            })
      }

      const token = jwt.sign({
            id:user._id,
      },process.env.JWT_SECRET,
      {
            expiresIn:'3d'
      })

      res.cookie("token" , token)

      return res.status(200).json({
            message:"login successfull",
            user:{
                  id:user._id,
                  username:user.username ,
                  email:user.email
            },
            token
      })
     }catch(err) {
      console.log("login err" , err) 

      return res.status(500).json({
            message:"Internal server error"
      })
     }

}

export const logout = async ( req , res) => {
      try{
            res.clearCookie('token')

            return res.status(200).json({
                  message:"Logout successfully"
            })
      }catch(err) {
            console.log("logout error", err)

            return res.status(500).json({
                  message:"internal server error"
            })
      }
}

export const getMe = async ( req , res ) => {
      
      try{
            
            const user = req.user  
            return res.status(200).json({
                  message:"User fetched successfully" ,
                  user:{

                        id:user._id ,
                        username:user.username,
                        email:user.email ,

                  }
            })

      }catch(err) {
            console.log("get me error" , err)

            return res.status(500).json({
                  message:"Internal server error"
            })
      }
}