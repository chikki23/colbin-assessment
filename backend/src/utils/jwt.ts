import jwt from "jsonwebtoken";
import { env } from "../env";

type JWTPayload = { sub: string; email: string };

export const signAccessToken = (payload: JWTPayload, expiresIn = "1h") =>
  jwt.sign(payload, env.JWT_SECRET, { expiresIn });

export const verifyToken = (token: string) =>
  jwt.verify(token, env.JWT_SECRET) as JWTPayload;
