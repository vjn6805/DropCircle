import { z } from "zod";

export const displayNameSchema = z
  .string()
  .trim()
  .min(1, "Enter a display name")
  .max(40, "Keep it under 40 characters");

export const roomNameSchema = z
  .string()
  .trim()
  .min(1, "Give your Circle a name")
  .max(80, "Keep the name under 80 characters");

export const messageSchema = z
  .string()
  .trim()
  .min(1, "Write a message first")
  .max(2000, "Messages are limited to 2,000 characters");

export const noteSchema = z
  .string()
  .trim()
  .min(1, "Write the note first")
  .max(5000, "Notes are limited to 5,000 characters");

export const linkItemSchema = z.object({
  title: z.string().trim().min(1, "Give the link a title").max(200),
  url: z
    .string()
    .trim()
    .max(2048)
    .refine((value) => {
      try {
        const parsed = new URL(value.startsWith("http") ? value : `https://${value}`);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    }, "Enter a valid web address"),
});

export const pollSchema = z.object({
  question: z.string().trim().min(1, "Ask a question").max(240),
  options: z
    .array(z.string().trim().min(1).max(120))
    .min(2, "A poll needs at least two options")
    .max(6, "A poll can have at most six options"),
});

export const ALLOWED_UPLOAD_MIME_PREFIXES = [
  "image/",
  "video/mp4",
  "audio/",
  "text/",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument",
  "application/vnd.ms-",
  "application/zip",
  "application/x-zip-compressed",
];

export const BLOCKED_UPLOAD_EXTENSIONS = [
  ".exe", ".msi", ".dmg", ".pkg", ".deb", ".rpm", ".apk", ".ipa",
  ".bat", ".cmd", ".sh", ".ps1", ".com", ".scr", ".jar", ".dll", ".so",
];

export function checkUploadFile(file: File, maxBytes: number): string | null {
  const name = file.name.toLowerCase();
  if (BLOCKED_UPLOAD_EXTENSIONS.some((ext) => name.endsWith(ext))) {
    return "That file type cannot be shared here.";
  }
  if (file.size === 0) return "This file is empty.";
  if (file.size > maxBytes) return "This file is larger than your plan allows for one file.";
  const mime = file.type || "";
  const allowed =
    mime.length === 0 ||
    ALLOWED_UPLOAD_MIME_PREFIXES.some((prefix) => mime.startsWith(prefix));
  if (!allowed && mime.startsWith("application/x-")) {
    return "That file type cannot be shared here.";
  }
  return null;
}

export function safeExternalUrl(raw: string): string | null {
  try {
    const url = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}
