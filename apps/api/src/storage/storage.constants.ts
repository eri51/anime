export const IMAGE_FOLDERS = ["covers", "characters", "media", "avatars"] as const;
export const ADMIN_IMAGE_FOLDERS = ["covers", "characters", "media"] as const;
export type ImageFolder = (typeof IMAGE_FOLDERS)[number];
export type AdminImageFolder = (typeof ADMIN_IMAGE_FOLDERS)[number];

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export const IMAGE_MIME_PATTERN = /^image\/(jpeg|png|webp|gif|avif)$/u;

export const IMAGE_MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export const IMAGE_EXTENSION_MIME_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

export const IMAGE_FILE_NAME_PATTERN = /^[a-z0-9-]+\.[a-z0-9]+$/u;
