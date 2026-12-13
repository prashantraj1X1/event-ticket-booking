import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

type AuthTokenPayload = JwtPayload & {
  role: "USER" | "ADMIN";
};

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const authorization = req.header("authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  const secret = process.env.JWT_SECRET;

  if (!token || !secret) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }

  try {
    const payload = jwt.verify(token, secret);
    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      (payload as AuthTokenPayload).role !== "USER" &&
        (payload as AuthTokenPayload).role !== "ADMIN"
    ) {
      res.status(401).json({ error: "Invalid authentication token." });
      return;
    }

    req.user = {
      id: payload.sub,
      role: (payload as AuthTokenPayload).role,
    };
    next();
  } catch {
    res.status(401).json({ error: "Invalid authentication token." });
  }
}

export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!req.user) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }

  if (req.user.role !== "ADMIN") {
    res.status(403).json({ error: "Administrator access required." });
    return;
  }

  next();
}
