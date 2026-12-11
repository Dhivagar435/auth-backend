import "reflect-metadata";
import { container } from "tsyringe";
import { DataSource } from "typeorm";
import { AppDataSource } from "./data-source";

container.registerInstance(DataSource, AppDataSource);

export { container };