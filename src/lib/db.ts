import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

/**
 * SQLite path sync:
 * - Prisma Migrate resolves `file:./dev.db` relative to `prisma/` → `prisma/dev.db`
 * - Prisma Client resolves relative paths against `process.cwd()` → project-root `dev.db`
 * Remap Client to `prisma/dev.db` so both tools share one database.
 */
function resolveDatabaseUrl() {
  const raw = process.env.DATABASE_URL;
  if (!raw || !raw.startsWith("file:")) return;

  let filePath = raw.slice("file:".length);
  if (filePath.startsWith("///")) filePath = filePath.slice(3);
  else if (filePath.startsWith("//")) return;

  const isWinAbs = /^[A-Za-z]:[\\/]/.test(filePath);
  const isUnixAbs = filePath.startsWith("/");
  if (isWinAbs || isUnixAbs) {
    process.env.DATABASE_URL = `file:${filePath.replace(/\\/g, "/")}`;
    return;
  }

  const cwd = /*turbopackIgnore: true*/ process.cwd();
  const basename = path.basename(filePath) || "dev.db";
  const prismaDb = path.join(cwd, "prisma", basename);
  const cwdDb = path.resolve(cwd, filePath);

  const chosen =
    fs.existsSync(/*turbopackIgnore: true*/ prismaDb) ? prismaDb : cwdDb;

  process.env.DATABASE_URL = `file:${chosen.replace(/\\/g, "/")}`;
}

resolveDatabaseUrl();

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export { prisma };
