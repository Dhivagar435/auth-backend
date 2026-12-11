import nodemailer from "nodemailer";
import { singleton } from "tsyringe";
import { env } from "../../config/env";

export interface EmailOptions {
  to: string;
  subject: string;
  message: string; // html
}

@singleton()
export class EmailService {
  private transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_APP_PASS },
  });

  async sendEmail(options: EmailOptions): Promise<void> {
    await this.transporter.sendMail({
      from: `"${env.APP_NAME}" <${env.SMTP_USER}>`,
      to: options.to,
      subject: options.subject,
      html: options.message,
    });
  }
}