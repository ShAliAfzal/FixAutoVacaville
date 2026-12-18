/**
 * Reset an AdminUser password on the connected DB.
 * No dotenv dependency — loads .env from the site root with fs.
 *
 * From the IIS site root (C:\inetpub\wwwroot\FixAutoVacaville-IIS):
 *
 *   cd C:\inetpub\wwwroot\FixAutoVacaville-IIS
 *   $env:ADMIN_EMAIL="admin@fixautovacaville.com"
 *   $env:ADMIN_PASSWORD="YourNewStrongPassword!"
 *   node scripts\reset-admin-password.mjs
 */
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(join(root, "package.json"));

/** Minimal .env loader (KEY=VALUE). Does not override existing process.env. */
function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  const text = readFileSync(filePath, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvFile(join(root, ".env"));

const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || "";

if (!email || !password) {
  console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD before running.");
  process.exit(1);
}
if (password.length < 10) {
  console.error("ADMIN_PASSWORD must be at least 10 characters.");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Put it in site-root .env or set it in the shell.");
  process.exit(1);
}

let bcrypt;
let PrismaClient;
try {
  bcrypt = require("bcryptjs");
  ({ PrismaClient } = require("@prisma/client"));
} catch (err) {
  console.error(
    "Missing bcryptjs or @prisma/client in this folder.\n" +
      "Run from the site root after dependencies are installed, e.g.:\n" +
      "  cd C:\\inetpub\\wwwroot\\FixAutoVacaville-IIS\n" +
      "  npm install bcryptjs @prisma/client\n" +
      "  npx prisma generate\n",
  );
  console.error(err);
  process.exit(1);
}

const prisma = new PrismaClient();

try {
  const passwordHash = await bcrypt.hash(password, 12);
  const result = await prisma.adminUser.updateMany({
    where: { email },
    data: { passwordHash },
  });

  if (result.count === 0) {
    console.error(`No AdminUser found for email: ${email}`);
    process.exit(1);
  }

  console.log(`Updated password for ${email} (${result.count} row).`);
} finally {
  await prisma.$disconnect();
}
