import { injectable } from "tsyringe";
import { Request, Response } from "express";
import { AuthService } from "../service/auth.service";
import { RegisterDto, LoginDto } from "../schema/auth.schema";
import { sendSuccess } from "../../../common/utils/response";
import { UnauthorizedError } from "../../../common/errors/AppError";
import {
  REFRESH_COOKIE,
  setRefreshCookie,
  clearRefreshCookie,
} from "../../../common/utils/cookie";

@injectable()
export class AuthController {
  constructor(private authService: AuthService) {}

  register = async (req: Request, res: Response) => {
    const user = await this.authService.register(req.body as RegisterDto);
    return sendSuccess(res, "Registered successfully", user, 201);
  };

  login = async (req: Request, res: Response) => {
    const { user, accessToken, refreshToken, refreshMaxAgeMs } =
      await this.authService.login(req.body as LoginDto);
    setRefreshCookie(res, refreshToken, refreshMaxAgeMs);
    return sendSuccess(res, "Login successful", { user, accessToken });
  };

  refresh = async (req: Request, res: Response) => {
    const token = req.cookies?.[REFRESH_COOKIE];
    if (!token) throw new UnauthorizedError("Refresh token missing");

    const { accessToken, refreshToken, refreshMaxAgeMs } =
      await this.authService.refresh(token);
    setRefreshCookie(res, refreshToken, refreshMaxAgeMs);
    return sendSuccess(res, "Token refreshed", { accessToken });
  };

  logout = async (req: Request, res: Response) => {
    await this.authService.logout(req.cookies?.[REFRESH_COOKIE]);
    clearRefreshCookie(res);
    return sendSuccess(res, "Logged out");
  };

  logoutAll = async (req: Request, res: Response) => {
    await this.authService.logoutAll(req.user!.id);
    clearRefreshCookie(res);
    return sendSuccess(res, "Logged out from all devices");
  };

  me = async (req: Request, res: Response) => {
    const user = await this.authService.getMe(req.user!.id);
    return sendSuccess(res, "Authenticated", user);
  };
}
