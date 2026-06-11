import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser"

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true 
}));
//what is the size of the json from which we are communicating through url
app.use(express.json({limit: "16kb"}));

/*
 * URL encoder is like just search on google and the query is seperated by '+'
 * if there is space or somewhere we see space on the url so that is by encoder.
 */
app.use(express.urlencoded({extended: true, limit: "16kb"}))
app.use(cookieParser())

import userRouter from "./routes/user.routes.js"

app.use("/api/v1/user", userRouter)

export default app;