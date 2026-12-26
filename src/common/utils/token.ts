import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import { env } from "../../config/env";
import { Role } from "../enums/role.enum";
import { UnauthorizedError } from "../errors/AppError";

export enum TokenType {
  ACCESS = "access",
  REFRESH = "refresh",
}

export interface TokenUser {
  id: number;
  role: Role;
}

export interface JwtPayload extends TokenUser {
  type: TokenType;
  jti?: string;
  exp: number;
}

export const signAccessToken = (user: TokenUser) =>
  jwt.sign(
    { id: user.id, role: user.role, type: TokenType.ACCESS },
    env.JWT_ACCESS_SECRET,
    {
      algorithm: "HS256",
      expiresIn: env.JWT_ACCESS_EXPIRES as jwt.SignOptions["expiresIn"],
    },
  );

export const signRefreshToken = (user: TokenUser) => {
  const jti = randomUUID();
  const token = jwt.sign(
    { id: user.id, role: user.role, type: TokenType.REFRESH },
    env.JWT_REFRESH_SECRET,
    {
      algorithm: "HS256",
      expiresIn: env.JWT_REFRESH_EXPIRES as jwt.SignOptions["expiresIn"],
      jwtid: jti,
    },
  );
  // TTL comes from the token itself, so env stays the only place for "7d"
  const { exp } = jwt.decode(token) as { exp: number };
  const ttlSeconds = exp - Math.floor(Date.now() / 1000);
  return { token, jti, ttlSeconds };
};

const verify = (token: string, secret: string, expected: TokenType) => {
  try {
    const payload = jwt.verify(token, secret, {
      algorithms: ["HS256"], // pin the algorithm
    }) as unknown as JwtPayload;
    if (payload.type !== expected) throw new Error("Wrong token type");
    return payload;
  } catch {
    throw new UnauthorizedError("Invalid or expired token");
  }
};

export const verifyAccessToken = (token: string) =>
  verify(token, env.JWT_ACCESS_SECRET, TokenType.ACCESS);

export const verifyRefreshToken = (token: string) =>
  verify(token, env.JWT_REFRESH_SECRET, TokenType.REFRESH);