/**
 * One-time copy of SQLite app data into SQL Server (Prisma schema).
 *
 * Usage (from site root, with DATABASE_URL pointing at SQL Server):
 *   node scripts/migrate-sqlite-to-sqlserver.mjs --sqlite=data/production.db
 *   node scripts/migrate-sqlite-to-sqlserver.mjs --sqlite=prisma/dev.db --dry-run
 *
 * Requires Node 22+ (uses built-in node:sqlite). Uploads stay on disk.
 */
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { PrismaClient } from "@prisma/client";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i < 1) continue;
    const k = t.slice(0, i).trim();
    let v = t.slice(i + 1).trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    if (process.env[k] === undefined) process.env[k] = v;
  }
}

loadEnvFile(path.join(process.cwd(), ".env"));

const args = process.argv.slice(2);
const sqliteArg = args.find((a) => a.startsWith("--sqlite="));
const dryRun = args.includes("--dry-run");
const sqlitePath = path.resolve(
  sqliteArg ? sqliteArg.slice("--sqlite=".length) : "data/production.db",
);

if (!fs.existsSync(sqlitePath)) {
  console.error(`SQLite file not found: ${sqlitePath}`);
  process.exit(1);
}

if (!process.env.DATABASE_URL?.startsWith("sqlserver://")) {
  console.error("DATABASE_URL must be a sqlserver:// connection string.");
  process.exit(1);
}

function asBool(v) {
  return v === true || v === 1 || v === "1";
}

function asDate(v) {
  if (v == null || v === "") return null;
  if (v instanceof Date) return v;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

function rows(db, table) {
  try {
    return db.prepare(`SELECT * FROM "${table}"`).all();
  } catch (err) {
    console.warn(`Skip missing table ${table}:`, err.message);
    return [];
  }
}

const db = new DatabaseSync(sqlitePath, { readOnly: true });
const prisma = new PrismaClient();

async function upsertMany(label, list, writeOne) {
  console.log(`${label}: ${list.length} row(s)`);
  if (dryRun) return;
  let ok = 0;
  for (const row of list) {
    await writeOne(row);
    ok += 1;
  }
  console.log(`  → wrote ${ok}`);
}

async function main() {
  const adminUsers = rows(db, "AdminUser");
  const visitors = rows(db, "Visitor");
  const sessions = rows(db, "Session");
  const events = rows(db, "AnalyticsEvent");
  const blogs = rows(db, "BlogPost");
  const jobs = rows(db, "JobPosting");
  const apps = rows(db, "CareerApplication");
  const logins = rows(db, "LoginAttempt");
  const leads = rows(db, "Lead");

  await upsertMany("AdminUser", adminUsers, (r) =>
    prisma.adminUser.upsert({
      where: { id: r.id },
      create: {
        id: r.id,
        email: r.email,
        passwordHash: r.passwordHash,
        name: r.name,
        role: r.role || "staff",
        createdAt: asDate(r.createdAt) ?? undefined,
        updatedAt: asDate(r.updatedAt) ?? undefined,
      },
      update: {
        email: r.email,
        passwordHash: r.passwordHash,
        name: r.name,
        role: r.role || "staff",
      },
    }),
  );

  await upsertMany("Visitor", visitors, (r) =>
    prisma.visitor.upsert({
      where: { id: r.id },
      create: {
        id: r.id,
        firstSeenAt: asDate(r.firstSeenAt) ?? undefined,
        lastSeenAt: asDate(r.lastSeenAt) ?? undefined,
        country: r.country,
        region: r.region,
        city: r.city,
        deviceType: r.deviceType,
        browser: r.browser,
        os: r.os,
        screenWidth: r.screenWidth ?? null,
        screenHeight: r.screenHeight ?? null,
      },
      update: {
        lastSeenAt: asDate(r.lastSeenAt) ?? undefined,
        country: r.country,
        region: r.region,
        city: r.city,
        deviceType: r.deviceType,
        browser: r.browser,
        os: r.os,
        screenWidth: r.screenWidth ?? null,
        screenHeight: r.screenHeight ?? null,
      },
    }),
  );

  await upsertMany("Session", sessions, (r) =>
    prisma.session.upsert({
      where: { id: r.id },
      create: {
        id: r.id,
        visitorId: r.visitorId,
        startedAt: asDate(r.startedAt) ?? undefined,
        lastActiveAt: asDate(r.lastActiveAt) ?? undefined,
        landingPage: r.landingPage,
        referrer: r.referrer,
        utmSource: r.utmSource,
        utmMedium: r.utmMedium,
        utmCampaign: r.utmCampaign,
        utmContent: r.utmContent,
        utmTerm: r.utmTerm,
        sourceType: r.sourceType,
      },
      update: {
        lastActiveAt: asDate(r.lastActiveAt) ?? undefined,
        landingPage: r.landingPage,
        referrer: r.referrer,
      },
    }),
  );

  await upsertMany("AnalyticsEvent", events, async (r) => {
    const existing = await prisma.analyticsEvent.findUnique({ where: { id: r.id } });
    if (existing) return;
    await prisma.analyticsEvent.create({
      data: {
        id: r.id,
        visitorId: r.visitorId,
        sessionId: r.sessionId,
        name: r.name,
        path: r.path,
        title: r.title,
        referrer: r.referrer,
        payloadJson: r.payloadJson,
        createdAt: asDate(r.createdAt) ?? undefined,
      },
    });
  });

  await upsertMany("BlogPost", blogs, (r) =>
    prisma.blogPost.upsert({
      where: { id: r.id },
      create: {
        id: r.id,
        slug: r.slug,
        title: r.title,
        excerpt: r.excerpt,
        content: r.content,
        coverImage: r.coverImage,
        coverAlt: r.coverAlt,
        category: r.category,
        authorName: r.authorName || "Fix Auto Vacaville",
        published: asBool(r.published),
        publishedAt: asDate(r.publishedAt),
        readingMins: r.readingMins ?? 5,
        seoTitle: r.seoTitle,
        seoDescription: r.seoDescription,
        createdAt: asDate(r.createdAt) ?? undefined,
        updatedAt: asDate(r.updatedAt) ?? undefined,
      },
      update: {
        slug: r.slug,
        title: r.title,
        excerpt: r.excerpt,
        content: r.content,
        coverImage: r.coverImage,
        coverAlt: r.coverAlt,
        category: r.category,
        authorName: r.authorName || "Fix Auto Vacaville",
        published: asBool(r.published),
        publishedAt: asDate(r.publishedAt),
        readingMins: r.readingMins ?? 5,
        seoTitle: r.seoTitle,
        seoDescription: r.seoDescription,
      },
    }),
  );

  await upsertMany("JobPosting", jobs, (r) =>
    prisma.jobPosting.upsert({
      where: { id: r.id },
      create: {
        id: r.id,
        slug: r.slug,
        title: r.title,
        department: r.department,
        location: r.location || "Vacaville, CA",
        employmentType: r.employmentType || "Full-time",
        shortDescription: r.shortDescription,
        overview: r.overview,
        responsibilities: r.responsibilities,
        requirements: r.requirements,
        benefits: r.benefits,
        published: asBool(r.published),
        createdAt: asDate(r.createdAt) ?? undefined,
        updatedAt: asDate(r.updatedAt) ?? undefined,
      },
      update: {
        slug: r.slug,
        title: r.title,
        department: r.department,
        location: r.location || "Vacaville, CA",
        employmentType: r.employmentType || "Full-time",
        shortDescription: r.shortDescription,
        overview: r.overview,
        responsibilities: r.responsibilities,
        requirements: r.requirements,
        benefits: r.benefits,
        published: asBool(r.published),
      },
    }),
  );

  await upsertMany("CareerApplication", apps, async (r) => {
    const existing = await prisma.careerApplication.findUnique({ where: { id: r.id } });
    if (existing) return;
    await prisma.careerApplication.create({
      data: {
        id: r.id,
        jobId: r.jobId || null,
        position: r.position,
        name: r.name,
        email: r.email,
        phone: r.phone,
        linkedinUrl: r.linkedinUrl,
        portfolioUrl: r.portfolioUrl,
        coverLetter: r.coverLetter,
        resumePath: r.resumePath,
        resumeName: r.resumeName,
        status: r.status || "new",
        createdAt: asDate(r.createdAt) ?? undefined,
        updatedAt: asDate(r.updatedAt) ?? undefined,
      },
    });
  });

  await upsertMany("LoginAttempt", logins, async (r) => {
    const existing = await prisma.loginAttempt.findUnique({ where: { id: r.id } });
    if (existing) return;
    await prisma.loginAttempt.create({
      data: {
        id: r.id,
        ipHash: r.ipHash,
        email: r.email,
        success: asBool(r.success),
        createdAt: asDate(r.createdAt) ?? undefined,
      },
    });
  });

  await upsertMany("Lead", leads, (r) =>
    prisma.lead.upsert({
      where: { id: r.id },
      create: {
        id: r.id,
        name: r.name,
        email: r.email ?? "",
        phone: r.phone,
        service: r.service,
        source: r.source || "chatbot",
        status: r.status || "new",
        landingPage: r.landingPage,
        referrer: r.referrer,
        utmSource: r.utmSource,
        utmMedium: r.utmMedium,
        utmCampaign: r.utmCampaign,
        deviceType: r.deviceType,
        browser: r.browser,
        os: r.os,
        ipAddress: r.ipAddress,
        country: r.country,
        region: r.region,
        city: r.city,
        conversationJson: r.conversationJson,
        answersJson: r.answersJson,
        photosJson: r.photosJson,
        notes: r.notes,
        visitorId: r.visitorId,
        sessionId: r.sessionId,
        deletedAt: asDate(r.deletedAt),
        deletedBy: r.deletedBy,
        createdAt: asDate(r.createdAt) ?? undefined,
        updatedAt: asDate(r.updatedAt) ?? undefined,
      },
      update: {
        name: r.name,
        email: r.email ?? "",
        phone: r.phone,
        service: r.service,
        source: r.source || "chatbot",
        status: r.status || "new",
        conversationJson: r.conversationJson,
        answersJson: r.answersJson,
        photosJson: r.photosJson,
        notes: r.notes,
        deletedAt: asDate(r.deletedAt),
        deletedBy: r.deletedBy,
      },
    }),
  );

  if (dryRun) {
    console.log("Dry run only — no rows written.");
  } else {
    console.log("SQLite → SQL Server copy finished.");
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    db.close();
    await prisma.$disconnect();
  });
