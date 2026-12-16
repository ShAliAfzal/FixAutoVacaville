/**
 * IIS entrypoint: lock cwd to this folder, load .env, ensure upload dirs,
 * then start the Next standalone server. Drop next to server.js in the release.
 */
const path = require("node:path");
const fs = require("node:fs");

const root = __dirname;
process.chdir(root);

// Load .env if present. App secrets/credentials in .env override web.config
// so the site folder .env is the source of truth for AUTH/ADMIN/DEVELOPER/BAR.
const envOverrideKeys = new Set([
  "AUTH_SECRET",
  "AUTH_COOKIE_SECURE",
  "ADMIN_EMAIL",
  "ADMIN_PASSWORD",
  "ADMIN_NAME",
  "DEVELOPER_EMAIL",
  "DEVELOPER_PASSWORD",
  "DEVELOPER_NAME",
  "BAR_LICENSE",
  "NEXT_PUBLIC_SITE_URL",
  "DATABASE_URL",
]);
const envPath = path.join(root, ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined || envOverrideKeys.has(key)) {
      process.env[key] = val;
    }
  }
}

process.env.NODE_ENV = process.env.NODE_ENV || "production";

if (!process.env.DATABASE_URL) {
  console.error(
    "[iis-server] DATABASE_URL is missing. Set a SQL Server URL in .env, e.g.\n" +
      "  sqlserver://HOST:1433;database=FixAutoVacaville;user=USER;password=PASS;encrypt=true;trustServerCertificate=true",
  );
  process.exit(1);
}

if (process.env.DATABASE_URL.startsWith("file:")) {
  console.error(
    "[iis-server] DATABASE_URL still points at SQLite (file:...). Switch to a sqlserver:// connection string.",
  );
  process.exit(1);
}

// Uploads stay on disk (photos, resumes) — not in SQL Server.
const dataDir = path.join(root, "data");
const uploadsEstimates = path.join(dataDir, "uploads", "estimates");
const uploadsResumes = path.join(dataDir, "uploads", "resumes");
for (const dir of [dataDir, uploadsEstimates, uploadsResumes, path.join(root, "logs")]) {
  fs.mkdirSync(dir, { recursive: true });
}

const dbUrlForLog = process.env.DATABASE_URL.replace(
  /(password|pwd)=([^;]+)/gi,
  "$1=***",
);
console.log("[iis-server] cwd=", process.cwd());
console.log("[iis-server] DATABASE_URL=", dbUrlForLog);
console.log("[iis-server] AUTH_SECRET set=", Boolean(process.env.AUTH_SECRET));
console.log("[iis-server] AUTH_COOKIE_SECURE=", process.env.AUTH_COOKIE_SECURE);

require("./server.js");
