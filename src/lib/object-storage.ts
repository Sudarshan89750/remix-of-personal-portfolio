import { createHash, createHmac } from "node:crypto";

function sha256(value: Buffer | string) { return createHash("sha256").update(value).digest("hex"); }
function hmac(key: Buffer | string, value: string) { return createHmac("sha256", key).update(value).digest(); }
function encodePath(value: string) {
  return value.split("/").map((segment) => encodeURIComponent(segment).replace(/[!*'()]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase())).join("/");
}

/** Uploads to any AWS Signature V4-compatible S3 endpoint (including Cloudflare R2). */
export async function putPublicObject(key: string, body: Buffer, contentType: string) {
  const endpoint = process.env.S3_ENDPOINT;
  const bucket = process.env.S3_BUCKET;
  const accessKey = process.env.S3_ACCESS_KEY_ID;
  const secretKey = process.env.S3_SECRET_ACCESS_KEY;
  const publicBase = process.env.S3_PUBLIC_URL;
  if (!endpoint || !bucket || !accessKey || !secretKey || !publicBase) throw new Error("S3-compatible object storage is not configured.");

  const base = new URL(endpoint);
  const region = process.env.S3_REGION || "auto";
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const objectPath = "/" + encodePath(bucket + "/" + key);
  const host = base.host;
  const payloadHash = sha256(body);
  const canonicalHeaders = "content-type:" + contentType + "\nhost:" + host + "\nx-amz-content-sha256:" + payloadHash + "\nx-amz-date:" + amzDate + "\n";
  const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = ["PUT", objectPath, "", canonicalHeaders, signedHeaders, payloadHash].join("\n");
  const scope = dateStamp + "/" + region + "/s3/aws4_request";
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonicalRequest)].join("\n");
  const kDate = hmac("AWS4" + secretKey, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, "s3");
  const kSigning = hmac(kService, "aws4_request");
  const signature = createHmac("sha256", kSigning).update(stringToSign).digest("hex");
  const authorization = "AWS4-HMAC-SHA256 Credential=" + accessKey + "/" + scope + ", SignedHeaders=" + signedHeaders + ", Signature=" + signature;
  const url = base.origin + objectPath;
  const response = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": contentType, Host: host, "x-amz-content-sha256": payloadHash, "x-amz-date": amzDate, Authorization: authorization },
    body: new Uint8Array(body),
  });
  if (!response.ok) throw new Error("Object storage upload failed with status " + response.status);
  return publicBase.replace(/\/$/, "") + "/" + key.split("/").map(encodeURIComponent).join("/");
}
