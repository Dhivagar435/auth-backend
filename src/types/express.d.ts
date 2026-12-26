import { TokenUser } from "../common/utils/token";

declare global {
  namespace Express {
    interface Request {
      user?: TokenUser;
    }
  }
}

export {};