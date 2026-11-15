import { SignJWT, jwtVerify } from "jose";
import crypto from "crypto";

const secret = new TextEncoder().encode(process.env.JWT_SECRET!);

export async function signStudentToken(payload: { id: number; email: string }) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifyStudentToken(token: string) {
  const { payload } = await jwtVerify(token, secret);
  return payload as { id: number; email: string };
}

export function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash, salt };
}

export function verifyPassword(password: string, salt: string, hash: string) {
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(derived, "hex"));
}

