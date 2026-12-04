import { createHmac, randomBytes, scrypt as nodeScrypt, timingSafeEqual } from "node:crypto";

const SESSION_COOKIE = "photogigs_session";
const SESSION_DAYS = 7;
const secret = () => (process.env.AUTH_SECRET?.length || 0) >= 32 ? process.env.AUTH_SECRET! : "";

function scrypt(value: string, salt: string) {
  return new Promise<Buffer>((resolve,reject)=>nodeScrypt(value,salt,64,(error,key)=>error?reject(error):resolve(key as Buffer)));
}
export async function hashPassword(password: string) {
  const salt=randomBytes(16).toString("hex");
  const key=await scrypt(password,salt);
  return salt+":"+key.toString("hex");
}
export async function verifyPassword(password: string,stored: string) {
  const [salt,hash]=stored.split(":");
  if(!salt||!hash) return false;
  const actual=await scrypt(password,salt);
  const expected=Buffer.from(hash,"hex");
  return actual.length===expected.length && timingSafeEqual(actual,expected);
}
export function createSessionToken(userId: string) {
  if(!secret()) throw new Error("AUTH_SECRET must be configured");
  const expires=Math.floor(Date.now()/1000)+SESSION_DAYS*24*60*60;
  const payload=userId+"."+expires;
  const signature=createHmac("sha256",secret()).update(payload).digest("hex");
  return payload+"."+signature;
}
export function readSessionToken(token?: string | null) {
  if(!token||!secret()) return null;
  const parts=token.split(".");
  if(parts.length!==3) return null;
  const [userId,expiry,signature]=parts;
  if(!userId||!/^\d+$/.test(expiry)||Number(expiry)<Math.floor(Date.now()/1000)) return null;
  const expected=createHmac("sha256",secret()).update(userId+"."+expiry).digest();
  let supplied: Buffer;
  try { supplied=Buffer.from(signature,"hex"); } catch { return null; }
  if(supplied.length!==expected.length||!timingSafeEqual(supplied,expected)) return null;
  return userId;
}
export function getSessionUserId(request: Request) {
  const cookie=request.headers.get("cookie")||"";
  const token=cookie.split(";").map(part=>part.trim()).find(part=>part.startsWith(SESSION_COOKIE+"="))?.slice(SESSION_COOKIE.length+1);
  try { return readSessionToken(token ? decodeURIComponent(token) : null); } catch { return null; }
}
export const sessionCookieName=SESSION_COOKIE;
export const sessionMaxAge=SESSION_DAYS*24*60*60;
