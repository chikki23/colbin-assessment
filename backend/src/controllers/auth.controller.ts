import { Request, Response } from "express";
import { prisma } from "../db";
import { registerSchema, loginSchema } from "../schemas/auth.schema";
import bcrypt from "bcrypt";
import { signAccessToken } from "../utils/jwt";
import { env } from "../env";

const cookieOpts = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 1000 * 60 * 60, // 1h
  domain: env.COOKIE_DOMAIN,
  path: "/",
};

export async function register(req: Request, res: Response) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { message: parsed.error.message } });

  const { email, password, name } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: { message: "Email already in use" } });

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({ data: { email, passwordHash, name } });

  const token = signAccessToken({ sub: user.id, email: user.email });
  res.cookie(env.COOKIE_NAME, token, cookieOpts);
  res.status(201).json({ user: { id: user.id, email: user.email, name: user.name } });
}

export async function login(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { message: parsed.error.message } });

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: { message: "Invalid credentials" } });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: { message: "Invalid credentials" } });

  const token = signAccessToken({ sub: user.id, email: user.email });
  res.cookie(env.COOKIE_NAME, token, cookieOpts);
  res.json({ user: { id: user.id, email: user.email, name: user.name } });
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie(env.COOKIE_NAME, { path: "/", domain: env.COOKIE_DOMAIN });
  res.json({ message: "Logged out" });
}
