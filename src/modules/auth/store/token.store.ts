import { inject, singleton } from "tsyringe";
import { RedisClient } from "../../../config/redis";


@singleton()
export class TokenStore {
  constructor(@inject("RedisClient") private redis: RedisClient) {}

  private key = (userId: number, jti: string) => `rt:${userId}:${jti}`;

  save = (userId: number, jti: string, ttlSeconds: number) =>
    this.redis.set(this.key(userId, jti), "1", { EX: ttlSeconds });

  // DEL returns 1 only for the first caller, so two parallel refreshes can't both win
  consume = async (userId: number, jti: string) =>
    (await this.redis.del(this.key(userId, jti))) === 1;

  removeAllForUser = async (userId: number) => {
    for await (const found of this.redis.scanIterator({
      MATCH: `rt:${userId}:*`,
      COUNT: 100,
    })) {
      const keys = Array.isArray(found) ? found : [found];
      if (keys.length) await this.redis.del(keys);
    }
  };
}