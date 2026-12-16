-- Quick-capture forms (hero) may submit without email.
-- Empty string keeps existing admin queries and indexes working.
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Lead" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL DEFAULT '',
    "phone" TEXT NOT NULL,
    "service" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'chatbot',
    "status" TEXT NOT NULL DEFAULT 'new',
    "landingPage" TEXT,
    "referrer" TEXT,
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    "deviceType" TEXT,
    "browser" TEXT,
    "os" TEXT,
    "ipAddress" TEXT,
    "country" TEXT,
    "region" TEXT,
    "city" TEXT,
    "conversationJson" TEXT,
    "answersJson" TEXT,
    "notes" TEXT,
    "visitorId" TEXT,
    "sessionId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Lead" (
  "id", "name", "email", "phone", "service", "source", "status",
  "landingPage", "referrer", "utmSource", "utmMedium", "utmCampaign",
  "deviceType", "browser", "os", "ipAddress", "country", "region", "city",
  "conversationJson", "answersJson", "notes", "visitorId", "sessionId",
  "createdAt", "updatedAt"
)
SELECT
  "id", "name", "email", "phone", "service", "source", "status",
  "landingPage", "referrer", "utmSource", "utmMedium", "utmCampaign",
  "deviceType", "browser", "os", "ipAddress", "country", "region", "city",
  "conversationJson", "answersJson", "notes", "visitorId", "sessionId",
  "createdAt", "updatedAt"
FROM "Lead";
DROP TABLE "Lead";
ALTER TABLE "new_Lead" RENAME TO "Lead";
CREATE INDEX "Lead_status_idx" ON "Lead"("status");
CREATE INDEX "Lead_service_idx" ON "Lead"("service");
CREATE INDEX "Lead_createdAt_idx" ON "Lead"("createdAt");
CREATE INDEX "Lead_email_idx" ON "Lead"("email");
CREATE INDEX "Lead_country_idx" ON "Lead"("country");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
