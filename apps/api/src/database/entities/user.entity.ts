import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

// Column types are explicit so the entity also works with tsx/esbuild, which
// does not emit the decorator metadata TypeORM otherwise uses to infer them.
@Entity("users")
export class User {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  // Clerk identity
  @Column({ type: "varchar", unique: true })
  clerkId: string;

  // Personal information
  @Column({ type: "varchar" })
  firstName: string;

  @Column({ type: "varchar" })
  lastName: string;

  @Column({ type: "varchar", unique: true })
  email: string;

  // Account status
  @Column({ type: "boolean", default: true })
  isActive: boolean;

  // Avatar
  @Column({ type: "varchar", nullable: true })
  avatar: string | null;

  // Timestamps
  @CreateDateColumn({ type: "timestamp" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updatedAt: Date;
}
