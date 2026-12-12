import "server-only";
import { createHmac, scryptSync, timingSafeEqual, createHash } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "nk_admin";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days on the founder's phone

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set (32+ characters)");
  return s;
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/** ADMIN_PASSWORD_HASH format: scrypt:<salt hex>:<hash hex> (generate with `npm run hash-password`). */
export function checkPassword(input: string): boolean {
  const hashed = process.env.ADMIN_PASSWORD_HASH;
  if (hashed) {
    const [algo, salt, hash] = hashed.split(":");
    if (algo !== "scrypt" || !salt || !hash) return false;
    const got = scryptSync(input, Buffer.from(salt, "hex"), 64);
    const want = Buffer.from(hash, "hex");
    return want.length === got.length && timingSafeEqual(got, want);
  }
  const plain = process.env.ADMIN_PASSWORD;
  if (plain && process.env.NODE_ENV !== "production") return safeEqual(input, plain);
  return false;
}

export async function createSession() {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const value = `${exp}.${sign(`admin.${exp}`)}`;
  (await cookies()).set(COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return safeEqual(sig, sign(`admin.${exp}`));
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

/* Basic in-memory brute-force protection for the login form. */
const attempts = new Map<string, { n: number; until: number }>();
export function loginBlocked(key: string) {
  const a = attempts.get(key);
  return !!a && a.n >= 5 && a.until > Date.now();
}
export function recordLoginFailure(key: string) {
  const a = attempts.get(key);
  const n = a && a.until > Date.now() ? a.n + 1 : 1;
  attempts.set(key, { n, until: Date.now() + 15 * 60 * 1000 });
}
export function clearLoginFailures(key: string) {
  attempts.delete(key);
}
