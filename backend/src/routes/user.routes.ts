import { Router } from "express";
import { me, updateMe } from "../controllers/user.controller";
import { requireAuth } from "../middleware/auth";

export const userRouter = Router();
userRouter.get("/me", requireAuth, me);
userRouter.put("/me", requireAuth, updateMe);
