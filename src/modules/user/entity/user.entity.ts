import { Entity, Column } from "typeorm";
import { BaseEntity } from "../../../common/entities/base.entity";
import { Role } from "../../../common/enums/role.enum";


@Entity("users")
export class User extends BaseEntity {
  @Column({ length: 100 })
  name!: string;

  @Column({ length: 150, unique: true })
  email!: string;

  @Column({ select: false }) // password never comes in normal queries
  password!: string;

  @Column({ type: "enum", enum: Role, default: Role.USER })
  role!: Role;

  @Column({ default: true })
  isActive!: boolean;
}
