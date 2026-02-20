import app from "./app.ts";
import dotenv from "dotenv";
import ip from "ip";
import { connectDB } from "./config/db.ts";

dotenv.config({ path: ".env" });

// connecting to mongodb
connectDB();

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  let networkUrl = "Unavailable";
  try {
    networkUrl = `http://${ip.address()}:${port}`;
  } catch (error) {
    console.warn("Could not detect network IP address.", error);
  }

  console.log(`App runing
  On Local:            http://localhost:${port}        
  On Your Network:  ${networkUrl} 
  `);
});
