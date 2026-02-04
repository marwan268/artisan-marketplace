import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

export const connectDB = async () => {
  try {
    mongoose.connect(process.env.MONGO_URI!);
    console.log("mongodb connect successfully");
  } catch (err) {
    console.log("mongodb connection failed!", err);
  }
};
