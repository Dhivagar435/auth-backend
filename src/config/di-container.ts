import "reflect-metadata";
import { container } from "tsyringe";
import { DataSource } from "typeorm";
import { AppDataSource } from "./data-source";
import { redisClient } from "./redis";

container.registerInstance(DataSource, AppDataSource);


container.registerInstance("RedisClient", redisClient);

export { container };