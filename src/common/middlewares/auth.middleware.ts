import { Request, Response, NextFunction, RequestHandler } from "express";
import { Role } from "../enums/role.enum";
import { UnauthorizedError, ForbiddenError } from "../errors/AppError";
import { verifyAccessToken } from "../utils/token";

export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new UnauthorizedError("Access token missing");
  }
  const payload = verifyAccessToken(header.slice(7));
  req.user = { id: payload.id, role: payload.role };
  next();
};

// 2. Are you allowed? (always put it AFTER authenticate)
export const authorize =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) throw new UnauthorizedError();
    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError("You don't have permission for this action");
    }
    next();
  };
