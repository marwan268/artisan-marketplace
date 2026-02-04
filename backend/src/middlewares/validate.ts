import z, { type ZodType } from "zod";
import { type Request, type Response, type NextFunction } from "express";

export const validate =
  (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const formatted = z.treeifyError(result?.error);
      const errors: Record<string, string> = {};

      result.error.issues.forEach((issue) => {
        const field = issue.path.join(".");
        if (!errors[field]) {
          errors[field] = issue.message;
        }
      });

      // return errors;

      return res.status(400).json({
        error: errors,
      });
    }

    req.body = result.data; // sanitized + validated
    next();
  };
