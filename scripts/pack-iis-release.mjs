/**
 * Build + pack a full IIS standalone release (no .env secrets).
 *
 * Usage: node scripts/pack-iis-release.mjs
 * Requires: npm run build already succeeded, OR set BUILD=1 to build first.
 */
import { execSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  rmSync,
  writeFileSync,
  readdirSync,
  statSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const outName = `fixauto-vacaville-iis-${stamp}`;
const distRoot = join(root, "dist-iis");
const outDir = join(distRoot, outName);

function run(cmd) {
  console.log(`> ${cmd}`);
  execSync(cmd, { cwd: root, stdio: "inherit", env: process.env });
}

if (process.env.BUILD !== "0") {
  run("npm run build");
}

const standalone = join(root, ".next", "standalone");
if (!existsSync(standalone)) {
  console.error("Missing .next/standalone — build failed or output.standalone is off.");
  process.exit(1);
}

rmSync(distRoot, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

console.log("Copying standalone server…");
cpSync(standalone, outDir, { recursive: true });

// Next standalone copies the local .env. Never ship secrets in the publish package.
for (const name of readdirSync(outDir)) {
  if (name === ".env" || name.startsWith(".env.")) {
    rmSync(join(outDir, name), { force: true });
    console.log(`Removed ${name} from the publish folder.`);
  }
}

const staticSrc = join(root, ".next", "static");
const staticDest = join(outDir, ".next", "static");
mkdirSync(join(outDir, ".next"), { recursive: true });
console.log("Copying .next/static…");
cpSync(staticSrc, staticDest, { recursive: true });

console.log("Copying public/…");
cpSync(join(root, "public"), join(outDir, "public"), { recursive: true });

console.log("Copying prisma/ + setup helpers…");
cpSync(join(root, "prisma"), join(outDir, "prisma"), { recursive: true });
cpSync(join(root, "scripts", "iis-server.js"), join(outDir, "iis-server.js"));
cpSync(join(root, "scripts", "setup-db.cmd"), join(outDir, "setup-db.cmd"));
mkdirSync(join(outDir, "scripts"), { recursive: true });
for (const f of [
  "seed-local-seo-blog-posts.mjs",
  "seed-seo-posts.mjs",
  "seed-week-1-blog-posts.mjs",
  "migrate-sqlite-to-sqlserver.mjs",
]) {
  const src = join(root, "scripts", f);
  if (existsSync(src)) cpSync(src, join(outDir, "scripts", f));
}

// Use HttpPlatformHandler web.config (this server's known-good setup — NOT iisnode).
const webConfigSrc = join(root, "web.config");
if (!existsSync(webConfigSrc)) {
  console.error("Missing root web.config (HttpPlatformHandler).");
  process.exit(1);
}
cpSync(webConfigSrc, join(outDir, "web.config"));


writeFileSync(
  join(outDir, "PUBLISH-TO-SERVER.txt"),
  `Fix Auto Vacaville — IIS full publish
====================================
Package: ${outName}
Built: ${new Date().toISOString()}

WHAT THIS PACKAGE INCLUDES
- Next.js standalone server with the latest chatbot price replies
- Chat quotes a posted General Price list amount when that service has one
- Chat fallback for services with no posted price, or a general "how much?"
- Private client review page at /client-review?key=CLIENT_REVIEW_KEY
- public/ assets
- prisma/ + setup-db.cmd
- iis-server.js entry + web.config

BLOG POSTS
- Already written to your live SQL Server DB when you ran the seed.
- You do NOT need to re-seed unless you want to refresh content:
    set PUBLISH=true&& node scripts\\seed-local-seo-blog-posts.mjs

DEPLOY STEPS (IIS)
1. Stop / recycle the site app pool (or stop the site briefly).
2. BACK UP the current site folder (and keep existing .env + data\\uploads).
3. Extract/copy THIS package OVER the site root
   (folder that already has .env, data\\, logs\\).
4. Do NOT overwrite .env with a blank one — keep the server .env.
   Confirm DATABASE_URL still points at your SQL Server.
   Add these lead-email settings to the server .env if they are missing:
     SENDGRID_API_KEY=your-sendgrid-key
     SENDGRID_FROM_EMAIL=info@flowtomorrow.com
     SENDGRID_FROM_NAME=flowTomorrow
     LEAD_NOTIFY_TO=vacaville@fixautousa.com
     LEAD_NOTIFY_BCC=socialaliafzal@gmail.com
   Add CLIENT_REVIEW_KEY to the server .env if it is missing.
   Share only this private review link:
     https://fixautovacaville.com/client-review?key=CLIENT_REVIEW_KEY
5. Ensure app pool = No Managed Code, and identity has Modify on:
     data\\
     logs\\
6. From the site root, run (optional if DB already migrated):
     setup-db.cmd
7. Recycle the app pool.
8. Smoke test:
     https://fixautovacaville.com/
     https://fixautovacaville.com/client-review
       — without the private key this should be not found
     https://fixautovacaville.com/client-review?key=CLIENT_REVIEW_KEY
     Open chatbot on /services/oil-change, ask "how much"
       — should quote Regular from $85 and up
     Open chatbot on /services/brakes, ask "how much"
       — should quote a brake job from $175 and up
     Open chatbot on /services/suspension, ask "how much"
       — should offer to take the request or call (707) 898-7313

NOTES
- Uploads stay on disk under data\\uploads — do not delete that folder.
- This zip intentionally excludes .env (secrets stay on the server).
`,
  "utf8",
);

// Zip via PowerShell for Windows reliability
const zipPath = join(distRoot, `${outName}.zip`);
const ps = `Compress-Archive -Path '${outDir}\\*' -DestinationPath '${zipPath}' -Force`;
execSync(`powershell -NoProfile -Command "${ps}"`, { stdio: "inherit" });

function dirSize(p) {
  let total = 0;
  for (const name of readdirSync(p)) {
    const fp = join(p, name);
    const st = statSync(fp);
    total += st.isDirectory() ? dirSize(fp) : st.size;
  }
  return total;
}

console.log("\nRelease ready:");
console.log("  Folder:", outDir);
console.log("  Zip:   ", zipPath);
console.log("  Approx folder MB:", (dirSize(outDir) / (1024 * 1024)).toFixed(1));
