import "reflect-metadata";
import http from "http";
import { app } from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";

const httpServer = http.createServer(app);

httpServer.listen(env.PORT, "0.0.0.0", () => {
  logger.info(`Server running on port ${env.PORT}`);
});

const shutdown = (signal: string) => {
  logger.info(`${signal} received, shutting down...`);
  httpServer.close(() => {
    logger.info("HTTP server closed");
    process.exit(0);
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
