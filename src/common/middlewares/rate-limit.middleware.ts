import { Request, RequestHandler } from "express";
import { redisClient } from "../../config/redis";
import { TooManyRequestsError } from "../errors/AppError";

interface Options {
  prefix: string;
  limit: number;
  windowSec: number;
  key?: (req: Request) => string;
}

export const rateLimit =
  ({ prefix, limit, windowSec, key = (req) => req.ip ?? "unknown" }: Options): RequestHandler =>
  async (req, res, next) => {
    const redisKey = `rl:${prefix}:${key(req)}`;

    // create with expiry only if new, then count (atomic)
    const [, count] = await redisClient
      .multi()
      .set(redisKey, "0", { EX: windowSec, NX: true })
      .incr(redisKey)
      .exec();

    if (Number(count) > limit) {
      res.setHeader("Retry-After", await redisClient.ttl(redisKey));
      throw new TooManyRequestsError("Too many attempts, try again later");
    }
    next();
  };