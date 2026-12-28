import crypto from "crypto";
import { env } from "@/lib/env";

export interface UploadedImageResult {
  secure_url: string;
  public_id: string;
}

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10MB

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function sanitizeFileExt(fileName: string, mimeType: string): string {
  const mimeMap: Record<string, string> = {
    "image/webp": "webp",
    "image/avif": "avif",
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/x-icon": "ico",
    "image/vnd.microsoft.icon": "ico",
    "image/svg+xml": "svg",
  };
  if (mimeMap[mimeType]) {
    return mimeMap[mimeType];
  }
  const match = fileName.toLowerCase().match(/\.([a-z0-9]{2,5})$/);
  return match?.[1] || "webp";
}

function getR2Config() {
  const accountId = env.R2_ACCOUNT_ID;
  const accessKeyId = env.R2_ACCESS_KEY_ID;
  const secretAccessKey = env.R2_SECRET_ACCESS_KEY;
  const bucketName = env.R2_BUCKET_NAME;
  const publicUrl = env.R2_PUBLIC_URL.replace(/\/+$/, "");

  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName || !publicUrl) {
    throw new Error(
      "Missing Cloudflare R2 configuration. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, and R2_PUBLIC_URL."
    );
  }

  return { accountId, accessKeyId, secretAccessKey, bucketName, publicUrl };
}

function buildAwsV4Headers(params: {
  method: "PUT" | "DELETE";
  host: string;
  canonicalUri: string;
  payloadHash: string;
  contentType?: string;
  accessKeyId: string;
  secretAccessKey: string;
}): Record<string, string> {
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const region = "auto";
  const service = "s3";

  const headers: Record<string, string> = {
    host: params.host,
    "x-amz-content-sha256": params.payloadHash,
    "x-amz-date": amzDate,
  };

  if (params.contentType) {
    headers["content-type"] = params.contentType;
  }

  const sortedKeys = Object.keys(headers).sort();
  const canonicalHeaders = sortedKeys
    .map((k) => `${k}:${(headers[k] ?? "").trim()}\n`)
    .join("");
  const signedHeaders = sortedKeys.join(";");

  const canonicalRequest = [
    params.method,
    params.canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    params.payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${params.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign, "utf8")
    .digest("hex");

  const authorization = `AWS4-HMAC-SHA256 Credential=${params.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return {
    ...headers,
    Authorization: authorization,
  };
}

export function isR2Enabled(): boolean {
  return env.STORAGE_PROVIDER === "r2";
}

export async function uploadToR2(
  file: File,
  folder = "ecommerce/products"
): Promise<UploadedImageResult> {
  if (file.size <= 0) {
    throw new Error("Uploaded file is empty");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Uploaded file exceeds the maximum allowed size of 10MB");
  }

  const { accountId, accessKeyId, secretAccessKey, bucketName, publicUrl } =
    getR2Config();

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const ext = sanitizeFileExt(file.name || "image", file.type || "image/webp");
  const cleanFolder = folder.replace(/^\/+|\/+$/g, "");
  const objectKey = `${cleanFolder}/${Date.now()}-${crypto.randomUUID()}.${ext}`;

  const host = `${accountId}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${bucketName}/${objectKey
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
  const payloadHash = sha256Hex(buffer);

  const signedHeaders = buildAwsV4Headers({
    method: "PUT",
    host,
    canonicalUri,
    payloadHash,
    contentType: file.type || "application/octet-stream",
    accessKeyId,
    secretAccessKey,
  });

  const response = await fetch(`https://${host}${canonicalUri}`, {
    method: "PUT",
    headers: {
      ...signedHeaders,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
    body: buffer,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(
      `Cloudflare R2 upload failed (${response.status}): ${errorText || response.statusText}`
    );
  }

  return {
    secure_url: `${publicUrl}/${objectKey}`,
    public_id: `r2:${objectKey}`,
  };
}

export async function deleteFromR2(publicId: string): Promise<void> {
  const objectKey = publicId.startsWith("r2:") ? publicId.slice(3) : publicId;
  if (!objectKey) return;

  const { accountId, accessKeyId, secretAccessKey, bucketName } = getR2Config();
  const host = `${accountId}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${bucketName}/${objectKey
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
  const payloadHash = sha256Hex("");

  const signedHeaders = buildAwsV4Headers({
    method: "DELETE",
    host,
    canonicalUri,
    payloadHash,
    accessKeyId,
    secretAccessKey,
  });

  const response = await fetch(`https://${host}${canonicalUri}`, {
    method: "DELETE",
    headers: signedHeaders,
  });

  if (!response.ok && response.status !== 404) {
    const errorText = await response.text().catch(() => "");
    throw new Error(
      `Cloudflare R2 delete failed (${response.status}): ${errorText || response.statusText}`
    );
  }
}
