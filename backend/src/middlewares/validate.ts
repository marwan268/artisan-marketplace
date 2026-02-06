import z, { ZodError, type ZodType } from "zod";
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

      return res.status(400).json({
        error: errors,
      });
    }

    req.body = result.data; // sanitized + validated
    next();
  };

// export const validate =
//   (schema: ZodType) =>
//   async (req: Request, res: Response, next: NextFunction) => {
//     try {
//       // Validate request body against schema
//       // const validatedData = await schema.parseAsync(req.body);
//       const validatedData = schema.safeParse(req.body);

//       console.log(validatedData);

//       // Replace body with validated data
//       req.body = validatedData;

//       next();
//     } catch (error) {
//       if (error instanceof ZodError) {
//         // Format Zod errors
//         const errors = error?.issues.map((err) => ({
//           field: err.path.join("."),
//           message: err.message,
//         }));

//         return res.status(400).json({
//           status: "error",
//           message: "Validation failed",
//           errors,
//         });
//       }

//       // Handle other errors
//       return res.status(500).json({
//         status: "error",
//         message: "Internal server error",
//       });
//     }
//   };
