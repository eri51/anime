import {
  HttpException,
  HttpStatus,
  Injectable,
} from "@nestjs/common";

const MAX_RETENTION_MS = 60 * 60 * 1000;
const MAX_BUCKETS = 10_000;

@Injectable()
export class AuthRateLimitService {
  private readonly buckets = new Map<string, number[]>();

  consume(key: string, limit: number, windowMs: number): void {
    const now = Date.now();
    const timestamps = (this.buckets.get(key) ?? []).filter(
      (timestamp) => now - timestamp < windowMs,
    );

    if (timestamps.length >= limit) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((windowMs - (now - timestamps[0])) / 1000),
      );

      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: "Слишком много попыток. Попробуйте позже.",
          error: "Too Many Requests",
          retryAfterSeconds,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    timestamps.push(now);
    this.buckets.set(key, timestamps);

    if (this.buckets.size > MAX_BUCKETS) {
      this.prune(now);
    }
  }

  private prune(now: number): void {
    for (const [key, timestamps] of this.buckets) {
      const kept = timestamps.filter(
        (timestamp) => now - timestamp < MAX_RETENTION_MS,
      );

      if (kept.length > 0) {
        this.buckets.set(key, kept);
      } else {
        this.buckets.delete(key);
      }
    }
  }
}
