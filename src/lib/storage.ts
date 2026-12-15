import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { env, isS3Configured } from "@/lib/env";

const ALLOWED_MIME_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Magic-byte signatures for the allowed image types. The client-supplied
 * Content-Type header is not trusted on its own: we check the actual bytes
 * before storing anything.
 */
function detectImageType(buffer: Buffer): string | null {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  if (
    buffer.length >= 6 &&
    (buffer.toString("ascii", 0, 6) === "GIF87a" ||
      buffer.toString("ascii", 0, 6) === "GIF89a")
  ) {
    return "image/gif";
  }
  return null;
}

function getS3Client(): S3Client {
  return new S3Client({
    region: env.s3Region,
    endpoint: env.s3Endpoint || undefined,
    credentials: {
      accessKeyId: env.s3AccessKeyId,
      secretAccessKey: env.s3SecretAccessKey,
    },
    forcePathStyle: Boolean(env.s3Endpoint),
  });
}

export interface UploadResult {
  url: string;
  key: string;
  provider: "s3" | "local";
}

export async function uploadMediaFile(file: File, folder = "listings"): Promise<UploadResult> {
  const ext = ALLOWED_MIME_TYPES.get(file.type);
  if (!ext) {
    throw new Error("Unsupported file type. Allowed formats: JPEG, PNG, WebP, GIF.");
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("File exceeds the 5 MB upload limit.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // The declared Content-Type is client-controlled; only store files whose
  // actual bytes match an allowed image format.
  const detectedType = detectImageType(buffer);
  if (!detectedType || detectedType !== file.type) {
    throw new Error("File content does not match an allowed image format.");
  }

  const fileName = `${Date.now()}-${randomUUID()}.${ext}`;
  const key = `${folder}/${fileName}`;

  if (isS3Configured()) {
    const client = getS3Client();
    await client.send(
      new PutObjectCommand({
        Bucket: env.s3Bucket,
        Key: key,
        Body: buffer,
        ContentType: file.type,
      })
    );

    const baseUrl = env.s3PublicUrl
      ? env.s3PublicUrl.replace(/\/$/, "")
      : `https://${env.s3Bucket}.s3.${env.s3Region}.amazonaws.com`;

    return {
      url: `${baseUrl}/${key}`,
      key,
      provider: "s3",
    };
  }

  // Local dev fallback: write to public/uploads/
  const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, fileName), buffer);

  return {
    url: `/uploads/${key}`,
    key,
    provider: "local",
  };
}

export async function deleteMediaFile(urlOrKey: string): Promise<void> {
  if (!urlOrKey) return;

  if (isS3Configured() && urlOrKey.startsWith("http")) {
    try {
      const parsed = new URL(urlOrKey);
      const key = parsed.pathname.replace(/^\//, "");
      if (!key) return;
      await getS3Client().send(
        new DeleteObjectCommand({
          Bucket: env.s3Bucket,
          Key: key,
        })
      );
    } catch {
      // Ignore cleanup errors for external URLs
    }
    return;
  }

  if (urlOrKey.startsWith("/uploads/")) {
    const relative = urlOrKey.replace(/^\/uploads\//, "");
    const uploadRoot = path.join(process.cwd(), "public", "uploads");
    const target = path.resolve(uploadRoot, relative);

    // Never delete outside public/uploads, even for keys containing "../".
    if (!target.startsWith(uploadRoot + path.sep)) {
      return;
    }

    try {
      await unlink(target);
    } catch {
      // File may already be removed
    }
  }
}
