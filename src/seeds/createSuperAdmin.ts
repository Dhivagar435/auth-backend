import "reflect-metadata";
import "../config/di-container";
import { randomBytes } from "crypto";
import bcrypt from "bcrypt";
import { container } from "tsyringe";
import { AppDataSource } from "../config/data-source";
import { env } from "../config/env";
import { logger } from "../config/logger";
import { Role } from "../common/enums/role.enum";
import { EmailService } from "../common/email/email.service";
import { EmailTemplate } from "../common/email/templates/account-created.template";
import { User } from "../modules/user/entity/user.entity";

async function run() {
  await AppDataSource.initialize();
  const repo = AppDataSource.getRepository(User);

  const exists = await repo.findOne({
    where: { email: env.SUPER_ADMIN_EMAIL },
    withDeleted: true,
  });
  if (exists) {
    logger.info("Super admin already exists, skipping");
    return;
  }

  // random password, "Aa@1" makes sure it has upper, lower, symbol and number
  const tempPassword = randomBytes(9).toString("base64url") + "Aa@1";

  const user = await repo.save(
    repo.create({
      name: env.SUPER_ADMIN_NAME,
      email: env.SUPER_ADMIN_EMAIL,
      password: await bcrypt.hash(tempPassword, 12),
      role: Role.SUPER_ADMIN,
    })
  );

  try {
    await container.resolve(EmailService).sendEmail({
      to: user.email,
      subject: `${env.APP_NAME} - Super Admin account created`,
      message: EmailTemplate({
        username: user.email,
        firstName: user.name,
        password: tempPassword,
        portalUrl: env.PORTAL_URL,
        appName: env.APP_NAME,
        userType: "Super Admin",
        welcomeMessage: "Welcome aboard!",
      }),
    });
    logger.info(`Super admin created, password mailed to ${user.email}`);
  } catch (err) {
    // mail failed = nobody knows the password, so undo and let the seed run again
    await repo.delete(user.id);
    throw err;
  }
}

run()
  .catch((err) => {
    logger.error({ err }, "Seed failed");
    process.exitCode = 1;
  })
  .finally(async () => {
    if (AppDataSource.isInitialized) await AppDataSource.destroy();
  });