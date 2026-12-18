/**
 * Print a bcrypt hash for AdminUser.passwordHash (cost 12).
 * No Prisma / DATABASE_URL needed — use the output in SQL Server.
 *
 *   node scripts/hash-admin-password.mjs "YourNewStrongPassword!"
 */
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const password = process.argv[2] || process.env.ADMIN_PASSWORD || "";
if (!password || password.length < 10) {
  console.error('Usage: node scripts/hash-admin-password.mjs "YourNewStrongPassword!"');
  process.exit(1);
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(join(root, "package.json"));
const bcrypt = require("bcryptjs");

const hash = await bcrypt.hash(password, 12);
console.log(hash);
