import { Router } from "express";
import { login, logout, register } from "../controllers/auth.controller";
import rateLimit from "express-rate-limit";

const limiter = rateLimit({ windowMs: 60_000, max: 20 });

export const authRouter = Router();
authRouter.post("/register", limiter, register);
authRouter.post("/login", limiter, login);
authRouter.post("/logout", logout);
