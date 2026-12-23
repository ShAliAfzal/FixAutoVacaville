import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { createHash } from "crypto";
import { prisma } from "@/lib/db";

const COOKIE = "fav_admin_session";
const MAX_AGE = 60 * 60 * 12; // 12 hours

export type AdminRole = "staff" | "developer";

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("AUTH_SECRET must be set (16+ chars).");
  }
  return new TextEncoder().encode(secret);
}

export type AdminSession = {
  sub: string;
  email: string;
  name: string;
  role: AdminRole;
};

export function isAdminRole(value: unknown): value is AdminRole {
  return value === "staff" || value === "developer";
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function hashIp(ip: string) {
  return createHash("sha256").update(ip + (process.env.AUTH_SECRET || "")).digest("hex");
}

export async function createSessionToken(session: AdminSession) {
  return new SignJWT({
    email: session.email,
    name: session.name,
    role: session.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.sub)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secretKey());
}

export async function readSession(): Promise<AdminSession | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    if (!payload.sub || typeof payload.email !== "string") return null;
    const role = isAdminRole(payload.role) ? payload.role : "staff";
    return {
      sub: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : "Admin",
      role,
    };
  } catch {
    return null;
  }
}

export async function requireAdmin(roles?: AdminRole[]) {
  const session = await readSession();
  if (!session) throw new Error("UNAUTHORIZED");
  if (roles && !roles.includes(session.role)) throw new Error("FORBIDDEN");
  return session;
}

/** Secure cookies require HTTPS. IP/http staging must set AUTH_COOKIE_SECURE=false. */
function cookieSecure() {
  if (process.env.AUTH_COOKIE_SECURE === "false") return false;
  if (process.env.AUTH_COOKIE_SECURE === "true") return true;
  return process.env.NODE_ENV === "production";
}

export async function setSessionCookie(token: string) {
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    secure: cookieSecure(),
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.set(COOKIE, "", {
    httpOnly: true,
    secure: cookieSecure(),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function checkLoginRateLimit(ipHash: string) {
  const since = new Date(Date.now() - 15 * 60 * 1000);
  const fails = await prisma.loginAttempt.count({
    where: { ipHash, success: false, createdAt: { gte: since } },
  });
  return fails < 8;
}

export async function recordLoginAttempt(opts: {
  ipHash: string;
  email?: string;
  success: boolean;
}) {
  await prisma.loginAttempt.create({
    data: {
      ipHash: opts.ipHash,
      email: opts.email,
      success: opts.success,
    },
  });
}

export function homeForRole(role: AdminRole) {
  return role === "developer" ? "/admin/blog" : "/admin";
}

export function canAccessAdminPath(role: AdminRole, pathname: string) {
  const path = pathname.split("?")[0] || "";
  const developerOnly =
    path === "/admin/blog" ||
    path.startsWith("/admin/blog/") ||
    path.startsWith("/admin/settings");

  if (developerOnly) return role === "developer";

  // Careers applications inbox is shared; job posting tools stay developer-gated in UI/API.
  if (path === "/admin/careers" || path.startsWith("/admin/careers/")) {
    return role === "staff" || role === "developer";
  }

  // Leads inbox + soft-delete/restore shared by shop staff and developer.
  if (path === "/admin/leads" || path.startsWith("/admin/leads/")) {
    return role === "staff" || role === "developer";
  }

  // Saved answers from the private client review page.
  if (path === "/admin/client-review" || path.startsWith("/admin/client-review/")) {
    return role === "staff" || role === "developer";
  }

  const staffOps =
    path === "/admin" ||
    path.startsWith("/admin/analytics");

  if (staffOps) return role === "staff";

  return role === "staff";
}

export { COOKIE as ADMIN_COOKIE_NAME };
