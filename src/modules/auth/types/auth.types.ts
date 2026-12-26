import { Role } from "../../../common/enums/role.enum";

export interface SafeUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  refreshMaxAgeMs: number;
}

export interface LoginResult extends TokenPair {
  user: SafeUser;
}