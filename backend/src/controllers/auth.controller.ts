import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { sendInvalidInput } from "./request-helpers";
import { authService } from "../services/auth.service";

const registerSchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendInvalidInput(res, parsed.error.issues);
    }

    try {
      const user = await authService.register(parsed.data);
      return res.status(201).json({ user });
    } catch (error) {
      return next(error);
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendInvalidInput(res, parsed.error.issues);
    }

    try {
      const result = await authService.login(parsed.data);
      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  },
};
