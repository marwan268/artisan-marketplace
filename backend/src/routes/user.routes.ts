import express from "express";
import { signup } from "../controller/auth.controller.ts";
import { validate } from "../middlewares/validate.ts";
import { signUpSchema } from "../validators/auth.validator.ts";

const userRouter = express.Router();

userRouter.post("/signup", validate(signUpSchema), signup);

export default userRouter;
