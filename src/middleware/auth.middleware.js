import jwt from 'jsonwebtoken'

export const authMiddleware = (req, res, next)=>{
    const authHeader = req.headers['authorization']

    if (!authHeader?.startsWith ('Beare')){
        return res.status(401).json({success: false, meessage: 'token requerido'})
    }

    const token = authHeader.split(' ')[1]

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET)
        next()
    } catch (error) {
        return res.status(401).json({success: false, message: 'token invalido'})
    }
}

