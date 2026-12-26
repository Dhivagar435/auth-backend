import { inject, injectable } from "tsyringe";
import { DataSource } from "typeorm";
import { User } from "../entity/user.entity";

@injectable()
export class UserRepository {
  constructor(@inject(DataSource) private dataSource: DataSource) {}

  private get repo() {
    return this.dataSource.getRepository(User);
  }

  findById = (id: number) => this.repo.findOne({ where: { id } });

  findByEmail = (email: string) => this.repo.findOne({ where: { email } });

  findByEmailWithPassword = (email: string) =>
    this.repo
      .createQueryBuilder("user")
      .addSelect("user.password")
      .where("user.email = :email", { email })
      .getOne();

  create = (data: Partial<User>) => this.repo.save(this.repo.create(data));
}