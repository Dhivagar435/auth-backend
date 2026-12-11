import {
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from "typeorm";

export abstract class BaseEntity {
  @PrimaryGeneratedColumn("increment")
  id!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @DeleteDateColumn()
  deletedAt?: Date | null;

  @Column({ type: "int", nullable: true })
  deletedBy?: number | null;

  @Column({ type: "int", nullable: true })
  createdBy?: number | null;

  @Column({ type: "int", nullable: true })
  updatedBy?: number | null;
}
