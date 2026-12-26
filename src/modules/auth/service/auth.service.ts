import { injectable } from "tsyringe";
import bcrypt from "bcrypt";
import { User } from "../../user/entity/user.entity";
import { LoginResult, SafeUser, TokenPair } from "../types/auth.types";
import { UserRepository } from "../../user/repository/user.repository";
import { TokenStore } from "../store/token.store";
import {
  signAccessToken,
  signRefreshToken,
  TokenUser,
  verifyRefreshToken,
} from "../../../common/utils/token";
import { LoginDto, RegisterDto } from "../schema/auth.schema";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from "../../../common/errors/AppError";
import { Role } from "../../../common/enums/role.enum";

const toSafeUser = (user: User): SafeUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
});

@injectable()
export class AuthService {
  constructor(
    private userRepo: UserRepository,
    private tokenStore: TokenStore,
  ) {}

  private issueTokens = async (user: TokenUser): Promise<TokenPair> => {
    const accessToken = signAccessToken(user);
    const refresh = signRefreshToken(user);
    await this.tokenStore.save(user.id, refresh.jti, refresh.ttlSeconds);
    return {
      accessToken,
      refreshToken: refresh.token,
      refreshMaxAgeMs: refresh.ttlSeconds * 1000,
    };
  };

  register = async (dto: RegisterDto): Promise<SafeUser> => {
    const exists = await this.userRepo.findByEmail(dto.email);
    if (exists) throw new ConflictError("Email already registered");

    const user = await this.userRepo.create({
      name: dto.name,
      email: dto.email,
      password: await bcrypt.hash(dto.password, 12),
      role: Role.USER,
    });
    return toSafeUser(user);
  };

  login = async (dto: LoginDto): Promise<LoginResult> => {
    const user = await this.userRepo.findByEmailWithPassword(dto.email);

    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedError("Invalid email or password");
    }
    if (!user.isActive) throw new ForbiddenError("Account is disabled");

    const tokens = await this.issueTokens({ id: user.id, role: user.role });
    return { user: toSafeUser(user), ...tokens };
  };

  refresh = async (refreshToken: string): Promise<TokenPair> => {
    const payload = verifyRefreshToken(refreshToken);

    const valid = await this.tokenStore.consume(payload.id, payload.jti!);
    if (!valid) {
      // valid JWT but not in Redis = already used or logged out = possible theft
      await this.tokenStore.removeAllForUser(payload.id);
      throw new UnauthorizedError("Session expired, please login again");
    }

    const user = await this.userRepo.findById(payload.id);
    if (!user || !user.isActive) {
      throw new UnauthorizedError("Session expired, please login again");
    }
    // role is read fresh from the DB, so role changes apply here
    return this.issueTokens({ id: user.id, role: user.role });
  };

  logout = async (refreshToken?: string) => {
    if (!refreshToken) return;
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      return; // already invalid, nothing to revoke
    }
    await this.tokenStore.consume(payload.id, payload.jti!);
  };

  logoutAll = (userId: number) => this.tokenStore.removeAllForUser(userId);

  getMe = async (id: number): Promise<SafeUser> => {
    const user = await this.userRepo.findById(id);
    if (!user) throw new NotFoundError("User not found");
    return toSafeUser(user);
  };
}
