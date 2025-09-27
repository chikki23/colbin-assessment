import { Request, Response } from "express";
import { prisma } from "../db";
import { updateProfileSchema } from "../schemas/user.schema";

export async function me(req: Request, res: Response) {
  const userId = (req as any).user.sub as string;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return res.status(404).json({ error: { message: "User not found" } });
  res.json({ user: { id: user.id, email: user.email, name: user.name, bio: user.bio ?? null } });
}

export async function updateMe(req: Request, res: Response) {
  const userId = (req as any).user.sub as string;
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { message: parsed.error.message } });

  const user = await prisma.user.update({ where: { id: userId }, data: parsed.data });
  res.json({ user: { id: user.id, email: user.email, name: user.name, bio: user.bio ?? null } });
}
