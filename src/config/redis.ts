import { createClient } from "redis";
import { env } from "./env";
import { logger } from "./logger";

export const redisClient = createClient({
  socket: { host: env.REDIS_HOST, port: env.REDIS_PORT },
  password: env.REDIS_PASSWORD,
});

export type RedisClient = typeof redisClient;

redisClient.on("error", (err) => logger.error({ err }, "Redis error"));

export const connectRedis = async () => {
  await redisClient.connect();
  logger.info("Redis connected");
};

export const disconnectRedis = async () => {
  if (redisClient.isOpen) await redisClient.quit();
};