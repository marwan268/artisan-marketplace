import app from "./app.ts";
import dotenv from "dotenv";
import { connectDB } from "./config/db.ts";

dotenv.config({ path: ".env" });

// connecting to mongodb
connectDB();

app.listen(process.env.PORT, () => {
  console.log(`Server is running on http://localhost:${process.env.PORT}`);
});
