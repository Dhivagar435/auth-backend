import { Response, CookieOptions } from "express";
import { env } from "../../config/env";

export const REFRESH_COOKIE = "refreshToken";

const base: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/v1/auth", // browser sends it only to auth routes
};

export const setRefreshCookie = (res: Response, token: string, maxAgeMs: number) =>
  res.cookie(REFRESH_COOKIE, token, { ...base, maxAge: maxAgeMs });

export const clearRefreshCookie = (res: Response) =>
  res.clearCookie(REFRESH_COOKIE, base);