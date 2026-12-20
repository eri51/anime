import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import {
  buildPasswordResetEmail,
  sendSmtpMail,
  type SmtpConfig,
} from "./smtp.client.js";

type PasswordResetEmailInput = {
  to: string;
  displayName: string;
  resetUrl: string;
  expiresInMinutes: number;
};

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback;
  const normalized = value.trim().toLowerCase();
  if (normalized === "true") return true;
  if (normalized === "false") return false;
  return fallback;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly config: ConfigService) {}

  async sendPasswordReset(input: PasswordResetEmailInput): Promise<void> {
    const smtp = this.readSmtpConfig();

    if (!smtp) {
      if (this.config.get<string>("NODE_ENV") === "production") {
        throw new Error("SMTP не настроен");
      }

      this.logger.warn(
        `SMTP не настроен; ссылка восстановления для ${input.to}: ${input.resetUrl}`,
      );
      return;
    }

    const email = buildPasswordResetEmail(
      input.displayName,
      input.resetUrl,
      input.expiresInMinutes,
    );

    await sendSmtpMail(smtp, {
      to: input.to,
      ...email,
    });
  }

  private readSmtpConfig(): SmtpConfig | null {
    const host = this.config.get<string>("SMTP_HOST")?.trim();
    const user = this.config.get<string>("SMTP_USER")?.trim();
    const rawPassword = this.config.get<string>("SMTP_PASSWORD")?.trim();

    if (!host || !user || !rawPassword) return null;

    const port = Number(this.config.get<string>("SMTP_PORT") ?? "465");
    if (!Number.isInteger(port) || port <= 0) {
      throw new Error("SMTP_PORT должен быть положительным целым числом");
    }

    const secure = parseBoolean(
      this.config.get<string>("SMTP_SECURE"),
      port === 465,
    );
    const from = this.config.get<string>("MAIL_FROM")?.trim() || user;
    const password = host.endsWith("gmail.com")
      ? rawPassword.replace(/\s+/g, "")
      : rawPassword;

    return { host, port, secure, user, password, from };
  }
}
