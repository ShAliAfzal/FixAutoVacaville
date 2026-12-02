import path from "node:path";
import { PrismaClient } from "@prisma/client";

/**
 * Resolve relative SQLite paths against process.cwd().
 * IIS/HttpPlatformHandler often starts Node with a cwd that still matches the
 * site folder — but a relative `file:./data/...` can also fail if cwd drifts.
 * Absolute paths make production login/DB stable.
 */
function resolveDatabaseUrl() {
  const raw = process.env.DATABASE_URL;
  if (!raw || !raw.startsWith("file:")) return;

  let filePath = raw.slice("file:".length);
  // Prisma accepts file:/absolute and file:./relative
  if (filePath.startsWith("//")) return;

  const isWinAbs = /^[A-Za-z]:[\\/]/.test(filePath);
  const isUnixAbs = filePath.startsWith("/");
  if (isWinAbs || isUnixAbs) return;

  const abs = path.resolve(/*turbopackIgnore: true*/ process.cwd(), filePath);
  process.env.DATABASE_URL = `file:${abs}`;
}

resolveDatabaseUrl();

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
