import { Request, Response, NextFunction } from "express";
import { env } from "../env";
import { verifyToken } from "../utils/jwt";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const bearer = req.headers.authorization?.split(" ")[1];
    const cookie = (req as any).cookies?.[env.COOKIE_NAME];
    const token = bearer || cookie;
    if (!token) return res.status(401).json({ error: { message: "Unauthorized" } });
    const payload = verifyToken(token);
    (req as any).user = payload;
    next();
  } catch {
    return res.status(401).json({ error: { message: "Invalid or expired token" } });
  }
}
