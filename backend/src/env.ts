export const env = {
  PORT: Number(process.env.PORT ?? 4000),
  NODE_ENV: process.env.NODE_ENV ?? "development",
  JWT_SECRET: process.env.JWT_SECRET!,
  COOKIE_NAME: process.env.COOKIE_NAME ?? "colbin_access",
  COOKIE_DOMAIN: process.env.COOKIE_DOMAIN ?? "localhost",
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? "http://localhost:5173",
};
if (!env.JWT_SECRET) throw new Error("JWT_SECRET missing");
