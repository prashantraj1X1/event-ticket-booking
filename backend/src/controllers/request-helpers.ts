import { Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../errors/app-error";

export function sendInvalidInput(res: Response, issues: z.ZodIssue[]) {
  return res.status(400).json({
    error: "Invalid input.",
    details: issues.map(({ path, message }) => ({ path, message })),
  });
}

export function getRouteParam(req: Request, name: string): string {
  const value = req.params[name];
  if (typeof value !== "string") {
    throw new AppError(400, `Invalid ${name}.`);
  }
  return value;
}

export function getAuthenticatedUserId(req: Request): string {
  if (!req.user) {
    throw new AppError(401, "Authentication required.");
  }
  return req.user.id;
}
