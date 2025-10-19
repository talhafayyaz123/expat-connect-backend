import { NextFunction, Request, Response } from "express";
import { AnyZodObject } from "zod";

const validateRequest =
  (schema: AnyZodObject) =>
  async (req: Request, res: Response, next: NextFunction) => {
    const body=req.body
    try {
      await schema.parseAsync(body);
      return next();
    } catch (err) {
      next(err);
    }
  };

export default validateRequest;
