import { randomUUID } from "node:crypto";
import net from "node:net";
import tls from "node:tls";

type SmtpSocket = net.Socket;

export type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
  from: string;
};

export type SmtpMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

type SmtpResponse = {
  code: number;
  lines: string[];
};

const SMTP_TIMEOUT_MS = 15_000;

class SmtpSession {
  private buffer = "";
  private readonly queuedLines: string[] = [];
  private readonly lineWaiters: Array<{
    resolve: (line: string) => void;
    reject: (error: Error) => void;
  }> = [];
  private failure: Error | null = null;
  private readonly onData = (chunk: string | Buffer) => {
    this.buffer += chunk.toString();
    this.flushLines();
  };
  private readonly onError = (error: Error) => this.fail(error);
  private readonly onClose = () =>
    this.fail(new Error("SMTP-соединение закрыто"));

  constructor(private socket: SmtpSocket) {
    this.attach(socket);
  }

  private attach(socket: SmtpSocket): void {
    socket.setEncoding("utf8");
    socket.on("data", this.onData);
    socket.on("error", this.onError);
    socket.on("close", this.onClose);
    socket.setTimeout(SMTP_TIMEOUT_MS, () => {
      socket.destroy(new Error("SMTP: превышено время ожидания"));
    });
  }

  private detach(socket: SmtpSocket): void {
    socket.off("data", this.onData);
    socket.off("error", this.onError);
    socket.off("close", this.onClose);
    socket.setTimeout(0);
  }

  private flushLines(): void {
    let lineEnd = this.buffer.indexOf("\r\n");

    while (lineEnd >= 0) {
      const line = this.buffer.slice(0, lineEnd);
      this.buffer = this.buffer.slice(lineEnd + 2);
      const waiter = this.lineWaiters.shift();

      if (waiter) {
        waiter.resolve(line);
      } else {
        this.queuedLines.push(line);
      }

      lineEnd = this.buffer.indexOf("\r\n");
    }
  }

  private fail(error: Error): void {
    if (this.failure) return;
    this.failure = error;

    for (const waiter of this.lineWaiters.splice(0)) {
      waiter.reject(error);
    }

    if (!this.socket.destroyed) {
      this.socket.destroy();
    }
  }

  private readLine(): Promise<string> {
    const queued = this.queuedLines.shift();
    if (queued !== undefined) return Promise.resolve(queued);
    if (this.failure) return Promise.reject(this.failure);

    return new Promise((resolve, reject) => {
      this.lineWaiters.push({ resolve, reject });
    });
  }

  private async readResponse(): Promise<SmtpResponse> {
    const lines: string[] = [];

    while (true) {
      const line = await this.readLine();
      lines.push(line);

      if (/^\d{3} /.test(line)) {
        return {
          code: Number.parseInt(lines[0].slice(0, 3), 10),
          lines,
        };
      }
    }
  }

  write(command: string): void {
    this.socket.write(`${command}\r\n`);
  }

  async command(
    command: string,
    expectedCodes: number[],
  ): Promise<SmtpResponse> {
    this.write(command);
    return this.expect(expectedCodes);
  }

  async expect(expectedCodes: number[]): Promise<SmtpResponse> {
    const response = await this.readResponse();

    if (!expectedCodes.includes(response.code)) {
      throw new Error(
        `SMTP: неожиданный ответ ${response.code}: ${response.lines.join(" | ")}`,
      );
    }

    return response;
  }

  async upgradeToTls(host: string): Promise<void> {
    const plainSocket = this.socket;
    this.detach(plainSocket);
    plainSocket.pause();

    const secureSocket = tls.connect({
      socket: plainSocket,
      servername: host,
      rejectUnauthorized: true,
    });

    this.socket = secureSocket;
    this.attach(secureSocket);

    await new Promise<void>((resolve, reject) => {
      secureSocket.once("secureConnect", resolve);
      secureSocket.once("error", reject);
    });
  }

  close(): void {
    this.detach(this.socket);
    this.socket.end();
  }
}

function connectPlain(host: string, port: number): Promise<SmtpSocket> {
  return new Promise((resolve, reject) => {
    const socket = net.connect({ host, port });
    socket.once("error", reject);
    socket.once("connect", () => resolve(socket));
  });
}

function connectSecure(host: string, port: number): Promise<SmtpSocket> {
  return new Promise((resolve, reject) => {
    const socket = tls.connect({
      host,
      port,
      servername: host,
      rejectUnauthorized: true,
    });
    socket.once("error", reject);
    socket.once("secureConnect", () => resolve(socket));
  });
}

function encodeHeader(value: string): string {
  if (/^[\x20-\x7E]*$/.test(value)) return value;

  return `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

function wrapBase64(value: string): string {
  return value.match(/.{1,76}/g)?.join("\r\n") ?? "";
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function parseAddress(value: string): string {
  const match = /<([^>]+)>/.exec(value);
  return (match?.[1] ?? value).trim();
}

function buildMessage(from: string, message: SmtpMessage): string {
  const fromAddress = parseAddress(from);
  const domain = fromAddress.split("@")[1]?.trim() || "edelweiss.local";
  const boundary = `=_edelweiss_${randomUUID()}`;

  return [
    `From: EDELWEISS <${fromAddress}>`,
    `To: ${message.to}`,
    `Subject: ${encodeHeader(message.subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${randomUUID()}@${domain}>`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "Auto-Submitted: auto-generated",
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    wrapBase64(Buffer.from(message.text, "utf8").toString("base64")),
    "",
    `--${boundary}`,
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    wrapBase64(Buffer.from(message.html, "utf8").toString("base64")),
    "",
    `--${boundary}--`,
  ].join("\r\n");
}

function dotStuff(message: string): string {
  return message
    .replaceAll("\r\n", "\n")
    .split("\n")
    .map((line) => (line.startsWith(".") ? `.${line}` : line))
    .join("\r\n");
}

export async function sendSmtpMail(
  config: SmtpConfig,
  message: SmtpMessage,
): Promise<void> {
  const fromAddress = parseAddress(config.from);
  const socket = config.secure
    ? await connectSecure(config.host, config.port)
    : await connectPlain(config.host, config.port);
  const session = new SmtpSession(socket);

  try {
    await session.expect([220]);
    await session.command("EHLO edelweiss.local", [250]);

    if (!config.secure) {
      await session.command("STARTTLS", [220]);
      await session.upgradeToTls(config.host);
      await session.command("EHLO edelweiss.local", [250]);
    }

    await session.command("AUTH LOGIN", [334]);
    await session.command(
      Buffer.from(config.user, "utf8").toString("base64"),
      [334],
    );
    await session.command(
      Buffer.from(config.password, "utf8").toString("base64"),
      [235],
    );

    await session.command(`MAIL FROM:<${fromAddress}>`, [250]);
    await session.command(`RCPT TO:<${message.to}>`, [250, 251]);
    await session.command("DATA", [354]);
    session.write(`${dotStuff(buildMessage(config.from, message))}\r\n.`);
    await session.expect([250]);
    await session.command("QUIT", [221]);
  } finally {
    session.close();
  }
}

export function buildPasswordResetEmail(
  displayName: string,
  resetUrl: string,
  expiresInMinutes: number,
): Pick<SmtpMessage, "subject" | "text" | "html"> {
  const safeName = escapeHtml(displayName);
  const safeUrl = escapeHtml(resetUrl);

  return {
    subject: "Восстановление доступа к EDELWEISS",
    text: [
      `Здравствуйте, ${displayName}!`,
      "",
      "Чтобы задать новый пароль, откройте ссылку:",
      resetUrl,
      "",
      `Ссылка действует ${expiresInMinutes} минут. Если вы не запрашивали восстановление, просто проигнорируйте это письмо.`,
      "",
      "EDELWEISS",
    ].join("\n"),
    html: [
      `<p>Здравствуйте, ${safeName}!</p>`,
      "<p>Чтобы задать новый пароль, откройте ссылку:</p>",
      `<p><a href="${safeUrl}">Задать новый пароль</a></p>`,
      `<p>Ссылка действует ${expiresInMinutes} минут. Если вы не запрашивали восстановление, просто проигнорируйте это письмо.</p>`,
      "<p>EDELWEISS</p>",
    ].join(""),
  };
}
