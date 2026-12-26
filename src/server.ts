import "reflect-metadata";
import "./config/di-container";
import http from "http";
import { app } from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { AppDataSource } from "./config/data-source";
import { connectRedis, disconnectRedis } from "./config/redis";

const httpServer = http.createServer(app);

async function bootstrap() {
  await AppDataSource.initialize();
  await connectRedis();
  logger.info("MySQL connected");

  httpServer.listen(env.PORT, "0.0.0.0", () => {
    logger.info(`Server running on port ${env.PORT}`);
  });
}

bootstrap().catch((err) => {
  logger.error({ err }, "Failed to start server");
  process.exit(1);
});

const shutdown = async (signal: string) => {
  logger.info(`${signal} received, shutting down...`);
  httpServer.close(async () => {
    await disconnectRedis();
    await AppDataSource.destroy();
    logger.info("Clean shutdown done");
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref(); // force exit if stuck
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
