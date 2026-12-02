import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function readingMins(content: string) {
  return Math.max(5, Math.round(content.trim().split(/\s+/).length / 200));
}

type CorePost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  coverImage: string | null;
  coverAlt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  content: string;
};

const blogDrafts = JSON.parse(
  readFileSync(join(__dirname, "blog-core-posts.json"), "utf8"),
) as CorePost[];

const blogs = blogDrafts.map((post) => ({
  ...post,
  readingMins: readingMins(post.content),
}));

const jobs = [
  {
    slug: "auto-body-technician",
    title: "Auto Body Technician",
    department: "Collision",
    employmentType: "Full-time",
    shortDescription:
      "Perform structural and cosmetic body repairs for collision customers in our Vacaville shop.",
    overview:
      "Fix Auto Vacaville is hiring an experienced auto body technician to join our Peabody Road team. You will repair collision damage to OEM-informed standards and collaborate with estimators and painters.",
    responsibilities: `- Complete body repairs including panel replacement, welding, and plastic repair
- Measure and restore structural dimensions where required
- Document additional damage and communicate with estimators
- Maintain a clean, safe stall and follow shop safety protocols
- Mentor apprentices when asked`,
    requirements: `- Hands-on auto body experience (I-CAR training a plus)
- Ability to read estimates and blueprints
- Reliable transportation and valid work authorization
- Team-first communication with customers and coworkers`,
    benefits: `- Competitive pay based on experience
- Stable weekday schedule (shop hours Mon-Fri)
- Fix Auto network training resources
- Growth path inside a busy Vacaville collision center`,
  },
  {
    slug: "customer-service-advisor",
    title: "Customer Service Advisor",
    department: "Front Office",
    employmentType: "Full-time",
    shortDescription:
      "Be the friendly first point of contact for estimates, updates, and delivery appointments.",
    overview:
      "Our advisors keep Vacaville customers informed from first call through vehicle delivery. If you communicate clearly and stay organized under a busy phone board, we want to meet you.",
    responsibilities: `- Greet customers and schedule estimates
- Coordinate rental and insurance questions with the production team
- Send text and email status updates
- Maintain tidy reception and accurate customer records`,
    requirements: `- Strong written and verbal English; Spanish is a plus
- Comfortable with phones, email, and basic shop software
- Professional presence and problem-solving attitude
- Prior service-advisor or retail experience preferred`,
    benefits: `- Weekday schedule aligned with shop hours
- Training on Fix Auto processes
- Opportunity to grow into senior advisor roles`,
  },
];

async function main() {
  const email = (process.env.ADMIN_EMAIL || "admin@fixautovacaville.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "ChangeMeNow!2026";
  const name = process.env.ADMIN_NAME || "Site Admin";
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash, name, role: "staff" },
    create: { email, passwordHash, name, role: "staff" },
  });

  const developerEmail = (
    process.env.DEVELOPER_EMAIL || "developer@fixautovacaville.com"
  ).toLowerCase();
  const developerPassword = process.env.DEVELOPER_PASSWORD || "DevChangeMe!2026";
  const developerName = process.env.DEVELOPER_NAME || "Site Developer";
  const developerHash = await bcrypt.hash(developerPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: developerEmail },
    update: { passwordHash: developerHash, name: developerName, role: "developer" },
    create: {
      email: developerEmail,
      passwordHash: developerHash,
      name: developerName,
      role: "developer",
    },
  });

  for (const post of blogs) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {
        ...post,
        published: true,
        authorName: "Fix Auto Vacaville",
      },
      create: {
        ...post,
        published: true,
        publishedAt: new Date(),
        authorName: "Fix Auto Vacaville",
      },
    });
  }

  for (const job of jobs) {
    await prisma.jobPosting.upsert({
      where: { slug: job.slug },
      update: { ...job, published: true, location: "Vacaville, CA" },
      create: { ...job, published: true, location: "Vacaville, CA" },
    });
  }

  console.log("Seed complete:", {
    staff: email,
    developer: developerEmail,
    blogs: blogs.length,
    jobs: jobs.length,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
