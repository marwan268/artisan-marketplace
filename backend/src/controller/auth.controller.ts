import { type Request, type Response } from "express";
import { User } from "../models/user.model.ts";
import type { SignUpInput } from "../validators/auth.validator.ts";

export const signup = async (
  req: Request<{}, {}, SignUpInput>,
  res: Response,
) => {
  try {
    const isAdded = await User.findOne({ email: req.body.email });

    if (isAdded) {
      return res.status(403).json({
        status: "failed",
        message: "This Email already Added!",
      });
    }

    const user = await User.create(req.body);

    res.status(201).json({
      id: user._id,
      email: user.email,
    });
  } catch (err) {
    res.status(500).json({ message: "Signup failed" });
  }
};
