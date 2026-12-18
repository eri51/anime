export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

export function readApiErrorMessage(error: unknown): string | null {
  if (typeof error !== "object" || error === null || !("message" in error)) {
    return null;
  }

  const value = (error as { message?: unknown }).message;

  if (Array.isArray(value)) {
    const text = value
      .filter((item): item is string => typeof item === "string")
      .join(" ");

    return text || null;
  }

  if (typeof value === "string" && value.trim()) {
    return value;
  }

  return null;
}
