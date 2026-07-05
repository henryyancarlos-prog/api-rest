import "dotenv/config"
import express from 'express'
import restaurantRouter from "./routes/restaurant.routes.js"
import authRouter from './routes/auth.routes.js'
import {apikeyMiddleware} from "./middleware/apikey.middleware.js"
import { errorMiddleware } from "./middleware/error.middleware.js"


// CREAR INSTANCIA
const app = express()
const PORT = process.env.PORT || 8000;

// ESPECIFICAR JSON
app.use(express.json());

//MIDDLEWARES
app.use(apikeyMiddleware)

// ENDPOINTS
app.use("/api/auth", authRouter)
app.use("/api", restaurantRouter)
app.use(errorMiddleware)

// CREAR EL SERVER
app.listen(PORT, () => {
    console.log(`Server running in ${PORT}🚀🚀🚀`);
});