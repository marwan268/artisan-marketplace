import app from "./app.ts";
import dotenv from "dotenv";
import ip from "ip";
import { connectDB } from "./config/db.ts";

dotenv.config({ path: ".env" });

// connecting to mongodb
connectDB();

app.listen(process.env.PORT, () => {
  console.log(`App runing
  On Local:            http://localhost:${process.env.PORT}        
  On Your Network:  http://${ip.address()}:${process.env.PORT} 
  `);
});
