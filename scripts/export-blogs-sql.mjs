/**
 * Export BlogPost rows from SQLite into a SQL Server upsert script.
 * Usage: node scripts/export-blogs-sql.mjs [sqlitePath] [outPath]
 */
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const sqlitePath = path.resolve(process.argv[2] || "data/production.db");
const outPath = path.resolve(process.argv[3] || "blogs-insert.sql");

const db = new DatabaseSync(sqlitePath, { readOnly: true });
const rows = db.prepare("SELECT * FROM BlogPost ORDER BY publishedAt ASC").all();

function sqlN(v) {
  if (v == null) return "NULL";
  return `N'${String(v).replace(/'/g, "''")}'`;
}

function sqlBit(v) {
  return v === 1 || v === true || v === "1" ? "1" : "0";
}

function sqlDate(v) {
  if (v == null || v === "") return "NULL";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "NULL";
  // SQL Server DATETIME2 friendly UTC
  return `'${d.toISOString().replace("T", " ").replace("Z", "")}'`;
}

const lines = [];
lines.push("USE FixAutoVacaville;");
lines.push("GO");
lines.push(`-- Generated from ${sqlitePath.replace(/\\/g, "/")}`);
lines.push(`-- Blog posts: ${rows.length}`);
lines.push("SET NOCOUNT ON;");
lines.push("GO");
lines.push("");

for (const r of rows) {
  const id = sqlN(r.id);
  const slug = sqlN(r.slug);
  const title = sqlN(r.title);
  const excerpt = sqlN(r.excerpt);
  const content = sqlN(r.content);
  const coverImage = sqlN(r.coverImage);
  const coverAlt = sqlN(r.coverAlt);
  const category = sqlN(r.category);
  const authorName = sqlN(r.authorName || "Fix Auto Vacaville");
  const published = sqlBit(r.published);
  const publishedAt = sqlDate(r.publishedAt);
  const readingMins = Number.isFinite(r.readingMins) ? r.readingMins : 5;
  const seoTitle = sqlN(r.seoTitle);
  const seoDescription = sqlN(r.seoDescription);
  const createdAt = sqlDate(r.createdAt) === "NULL" ? "SYSUTCDATETIME()" : sqlDate(r.createdAt);
  const updatedAt = sqlDate(r.updatedAt) === "NULL" ? "SYSUTCDATETIME()" : sqlDate(r.updatedAt);

  lines.push(`-- ${r.slug}`);
  lines.push(`IF EXISTS (SELECT 1 FROM [dbo].[BlogPost] WHERE [slug] = ${slug})`);
  lines.push(`BEGIN`);
  lines.push(`  UPDATE [dbo].[BlogPost] SET`);
  lines.push(`    [title] = ${title},`);
  lines.push(`    [excerpt] = ${excerpt},`);
  lines.push(`    [content] = ${content},`);
  lines.push(`    [coverImage] = ${coverImage},`);
  lines.push(`    [coverAlt] = ${coverAlt},`);
  lines.push(`    [category] = ${category},`);
  lines.push(`    [authorName] = ${authorName},`);
  lines.push(`    [published] = ${published},`);
  lines.push(`    [publishedAt] = ${publishedAt},`);
  lines.push(`    [readingMins] = ${readingMins},`);
  lines.push(`    [seoTitle] = ${seoTitle},`);
  lines.push(`    [seoDescription] = ${seoDescription},`);
  lines.push(`    [updatedAt] = ${updatedAt}`);
  lines.push(`  WHERE [slug] = ${slug};`);
  lines.push(`END`);
  lines.push(`ELSE`);
  lines.push(`BEGIN`);
  lines.push(`  INSERT INTO [dbo].[BlogPost]`);
  lines.push(`    ([id],[slug],[title],[excerpt],[content],[coverImage],[coverAlt],[category],[authorName],[published],[publishedAt],[readingMins],[seoTitle],[seoDescription],[createdAt],[updatedAt])`);
  lines.push(`  VALUES`);
  lines.push(`    (${id}, ${slug}, ${title}, ${excerpt}, ${content}, ${coverImage}, ${coverAlt}, ${category}, ${authorName}, ${published}, ${publishedAt}, ${readingMins}, ${seoTitle}, ${seoDescription}, ${createdAt}, ${updatedAt});`);
  lines.push(`END`);
  lines.push(`GO`);
  lines.push("");
}

lines.push("SELECT [slug], [title], [published] FROM [dbo].[BlogPost] ORDER BY [publishedAt];");
lines.push("GO");

fs.writeFileSync(outPath, lines.join("\n"), "utf8");
console.log(`Wrote ${outPath} (${rows.length} posts)`);
for (const r of rows) console.log(`  - ${r.slug}`);
