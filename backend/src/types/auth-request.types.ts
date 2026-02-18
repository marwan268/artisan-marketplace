import type { Request } from "express";
import type { UserDocument } from "../models/user.types.ts";

export interface AuthRequest extends Request {
  user?: UserDocument | undefined;
  file?: Express.Multer.File | undefined;
  files?:
    | Express.Multer.File[]
    | { [fieldname: string]: Express.Multer.File[] }
    | undefined;
}
