/**
 * Generate the two Vacaville local SEO blog posts via KoalaWriter API v2,
 * then save HTML + a markdown conversion under data/koala-articles/.
 *
 * Requires KOALA_API_KEY in .env (or environment).
 *
 * Usage: node scripts/generate-koala-local-seo-articles.mjs
 */
import { readFileSync, mkdirSync, writeFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const outDir = join(root, "data", "koala-articles");

function loadEnv() {
  const envPath = join(root, ".env");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    if (!process.env[m[1]]) process.env[m[1]] = v;
  }
}

loadEnv();

const API_KEY = process.env.KOALA_API_KEY;
const BASE = (process.env.KOALA_API_BASE_URL || "https://koala.sh/api").replace(
  /\/$/,
  "",
);
const GPT = process.env.KOALA_GPT_VERSION || "gpt-5.6-luna";

if (!API_KEY) {
  console.error("Missing KOALA_API_KEY");
  process.exit(1);
}

const BUSINESS = {
  name: "Fix Auto Vacaville",
  former: "Peabody Auto Body",
  phone: "(707) 898-7313",
  email: "vacaville@fixautousa.com",
  address: "70 Peabody Road, Vacaville, CA 95687",
  hours: "Monday–Friday 9:00 AM–5:00 PM; closed Saturday and Sunday",
  site: "https://fixautovacaville.com",
};

const sharedInstructions = `
Write for Fix Auto Vacaville (${BUSINESS.former}), a real collision / auto body shop in Vacaville, California.
Use ONLY these verified business facts — never invent certifications, review counts, awards, or testimonials:
- Phone: ${BUSINESS.phone}
- Email: ${BUSINESS.email}
- Address: ${BUSINESS.address}
- Hours: ${BUSINESS.hours}
- Website: ${BUSINESS.site}
- Qualifying repairs may be backed by Fix Auto USA nationwide limited lifetime warranty — say "ask for written terms," do not invent coverage details.

Audience: Vacaville / Solano County drivers researching auto body or collision repair.
Tone: conversational, professional, helpful; no generic AI filler; no keyword stuffing.
Include California consumer context where relevant (shop choice rights under CA Insurance Code §758.5; BAR registration awareness) with accurate framing.
Mention ADAS / sensor calibration when discussing bumper and modern vehicle repairs.
Cover realistic repair timelines as ranges, not guarantees.
Include a FAQ section with 6–8 practical questions.
Include a clear CTA to call ${BUSINESS.phone}, email ${BUSINESS.email}, or start a photo estimate at ${BUSINESS.site}/estimate.
Where natural, mention these internal paths as plain URLs (not fake pages):
${BUSINESS.site}/services/auto-body-repair
${BUSINESS.site}/services/collision-repair
${BUSINESS.site}/services/paintless-dent-repair
${BUSINESS.site}/services/paint-repair
${BUSINESS.site}/services/adas-calibration
${BUSINESS.site}/estimate
${BUSINESS.site}/contact
${BUSINESS.site}/areas/fairfield
${BUSINESS.site}/areas/dixon
Do not invent competitor reviews or claim #1 rankings. Do not promise Google rankings.
Target roughly 1,600–2,200 words of high-value content.
`.trim();

const jobs = [
  {
    fileStem: "auto-body-repair-in-vacaville",
    targetKeyword: "Auto Body Repair in Vacaville",
    title: "Auto Body Repair in Vacaville: What Local Drivers Should Know",
    articleInstructions: `${sharedInstructions}

Primary keyword: Auto Body Repair in Vacaville.
Also cover naturally: auto body repair Vacaville CA, collision repair Vacaville, bumper repair, dent repair, paint repair, accident damage repair.
Structure should include: engaging intro; what auto body repair covers; common local damage scenarios; step-by-step repair process; timelines; insurance + California shop choice; how to choose a shop; Vacaville local details; FAQ; CTA.
Compete with thin local shop location pages by going deeper on process, rights, ADAS, and estimates.`,
    extraEntitiesPrompt:
      "Vacaville CA, collision repair, bumper repair, paintless dent repair, ADAS calibration, insurance claim, written estimate, Fix Auto Vacaville, Peabody Road",
  },
  {
    fileStem: "how-to-choose-an-auto-body-shop-near-you-vacaville",
    targetKeyword: "Auto Body Shop Near Me",
    title: "How to Choose an Auto Body Shop Near You in Vacaville",
    articleInstructions: `${sharedInstructions}

Primary keyword intent: Auto Body Shop Near Me — write for people searching near me, but optimize for Vacaville locals without awkwardly repeating "near me" in every paragraph.
Also cover: best auto body shop near me, local collision repair shop, dent repair near me, accident repair shop — naturally.
Structure: what near-me searchers want; Vacaville checklist for choosing a shop; insurance/shop choice; ADAS readiness; red flags; local logistics (hours/address); what "best" means; step-by-step from search to drop-off; FAQ; CTA.
Make it a decision guide, not a directory page.`,
    extraEntitiesPrompt:
      "Vacaville, local auto body shop, collision center, photo estimate, insurance preferred shop, ADAS, warranty, Fairfield, Dixon",
  },
];

async function createArticle(job) {
  const body = {
    targetKeyword: job.targetKeyword,
    articleType: "blog_post",
    gptVersion: GPT,
    language: "English",
    pointOfView: "second_person",
    toneOfVoiceProfile: "Professional, clear, locally helpful automotive advisor",
    title: job.title,
    realTimeData: true,
    shouldCiteSources: true,
    includeFaq: true,
    includeKeyTakeaways: false,
    includeConclusion: true,
    articleLength: "long",
    seoOptimizationLevel: "manual",
    extraEntitiesPrompt: job.extraEntitiesPrompt,
    articleInstructions: job.articleInstructions,
    includeCta: true,
    ctaPrompt: `End with a strong but non-spammy CTA for Fix Auto Vacaville: call ${BUSINESS.phone}, visit ${BUSINESS.address}, or start a free photo estimate at ${BUSINESS.site}/estimate. Mention email ${BUSINESS.email}.`,
    multimediaOption: "none",
    brandMentionLevel: "subtle",
    country: "United States",
    autoPolish: true,
    polishSettings: {
      "split-up-long-paragraphs": true,
      "remove-mid-article-conclusions": true,
      "remove-repetitive-sentences": true,
      "convert-passive-voice": false,
      "simplify-complex-sentences": false,
      humanize: true,
    },
  };

  const res = await fetch(`${BASE}/articles/v2/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Create failed (${res.status}): ${text || res.statusText}`);
  }
  const json = JSON.parse(text);
  if (!json.articleId) throw new Error(`No articleId in response: ${text}`);
  return json.articleId;
}

async function waitForArticle(articleId) {
  for (;;) {
    const res = await fetch(`${BASE}/articles/${articleId}`, {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });
    const text = await res.text();
    if (!res.ok) {
      throw new Error(`Status failed (${res.status}): ${text || res.statusText}`);
    }
    const article = JSON.parse(text);
    const pct = Math.round((article.progress || 0) * 100);
    console.log(
      `  [${articleId.slice(0, 8)}] ${article.status} — ${article.statusDetail || ""} (${pct}%)`,
    );
    if (article.status === "finished") return article;
    if (article.status === "failed") {
      throw new Error(`Article failed: ${article.error || "unknown error"}`);
    }
    await new Promise((r) => setTimeout(r, 8000));
  }
}

function htmlToMarkdown(html) {
  let s = html;
  s = s.replace(/\r\n/g, "\n");
  s = s.replace(/<script[\s\S]*?<\/script>/gi, "");
  s = s.replace(/<style[\s\S]*?<\/style>/gi, "");
  s = s.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, (_, t) => `# ${stripTags(t).trim()}\n\n`);
  s = s.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_, t) => `## ${stripTags(t).trim()}\n\n`);
  s = s.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_, t) => `### ${stripTags(t).trim()}\n\n`);
  s = s.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, (_, t) => `#### ${stripTags(t).trim()}\n\n`);
  s = s.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, t) => `- ${stripTags(t).trim()}\n`);
  s = s.replace(/<\/?(ul|ol)[^>]*>/gi, "\n");
  s = s.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, (_, t) => `${inline(t).trim()}\n\n`);
  s = s.replace(/<br\s*\/?>/gi, "\n");
  s = s.replace(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, t) => {
    const label = stripTags(t).trim() || href;
    return `[${label}](${href})`;
  });
  s = s.replace(/<\/?(strong|b)[^>]*>/gi, "**");
  s = s.replace(/<\/?(em|i)[^>]*>/gi, "*");
  s = stripTags(s);
  s = s.replace(/\n{3,}/g, "\n\n").trim() + "\n";
  return s;
}

function stripTags(s) {
  return String(s)
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function inline(s) {
  return String(s)
    .replace(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, t) => {
      const label = stripTags(t).trim() || href;
      return `[${label}](${href})`;
    })
    .replace(/<\/?(strong|b)[^>]*>/gi, "**")
    .replace(/<\/?(em|i)[^>]*>/gi, "*")
    .replace(/<[^>]+>/g, "");
}

function adaptForSiteMarkdown(md) {
  // Drop leading H1 (site page already renders post.title as H1)
  let body = md.replace(/^#\s+.+\n+/, "");
  // Normalize FAQ heading for our FAQ parser
  body = body.replace(
    /^##\s+(FAQs?|Frequently Asked Questions).*$/im,
    "## Frequently asked questions",
  );
  // Rewrite absolute site URLs to relative paths for internal links
  body = body.replaceAll("https://fixautovacaville.com", "");
  // Ensure FAQ questions are ### for splitContentAndFaqs
  // Koala often uses h3 already; leave as-is if present
  return body.trim() + "\n";
}

async function main() {
  mkdirSync(outDir, { recursive: true });
  const summary = [];

  for (const job of jobs) {
    console.log(`\nCreating Koala article: ${job.targetKeyword}`);
    const articleId = await createArticle(job);
    console.log(`  queued articleId=${articleId}`);
    const article = await waitForArticle(articleId);
    const html =
      article.output?.polishedHtml || article.output?.html || "";
    if (!html) throw new Error(`No HTML output for ${articleId}`);

    const rawMd = htmlToMarkdown(html);
    const siteMd = adaptForSiteMarkdown(rawMd);
    const htmlPath = join(outDir, `${job.fileStem}.html`);
    const mdPath = join(outDir, `${job.fileStem}.md`);
    const metaPath = join(outDir, `${job.fileStem}.meta.json`);

    writeFileSync(htmlPath, html, "utf8");
    writeFileSync(mdPath, siteMd, "utf8");
    writeFileSync(
      metaPath,
      JSON.stringify(
        {
          articleId,
          targetKeyword: job.targetKeyword,
          title: job.title,
          gptVersion: GPT,
          status: article.status,
          wordCount: siteMd.trim().split(/\s+/).length,
          savedAt: new Date().toISOString(),
        },
        null,
        2,
      ),
      "utf8",
    );

    summary.push({
      fileStem: job.fileStem,
      articleId,
      words: siteMd.trim().split(/\s+/).length,
      mdPath,
    });
    console.log(`  saved ${mdPath} (~${summary.at(-1).words} words)`);
  }

  writeFileSync(
    join(outDir, "summary.json"),
    JSON.stringify(summary, null, 2),
    "utf8",
  );
  console.log("\nAll Koala articles finished.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
