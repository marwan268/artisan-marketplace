import express, { type Application } from "express";
import morgan from "morgan";
import dotenv from "dotenv";
import userRouter from "./routes/user.routes.ts";

dotenv.config();

const app: Application = express();

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// MIDDLEWARE
app.use(express.json());

// Routes
app.use("/api/auth", userRouter);

export default app;
