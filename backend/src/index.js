import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./db/database.js";

dotenv.config({
    path: "./.env",
});

const startServer = async () => {
    try {
        await connectDB();

        app.on("error", (err) => {
            console.error("Server Error:", err);
        });

        app.listen(process.env.PORT || 8000, () => {   // app will listen
            console.log(` Server is running at port :     
            ${process.env.PORT}`);
        });
    }
    catch (error) {
        console.error(error);
    }
};

startServer();