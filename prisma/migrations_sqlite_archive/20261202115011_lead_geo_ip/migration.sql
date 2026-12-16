-- AlterTable
ALTER TABLE "Lead" ADD COLUMN "city" TEXT;
ALTER TABLE "Lead" ADD COLUMN "country" TEXT;
ALTER TABLE "Lead" ADD COLUMN "ipAddress" TEXT;
ALTER TABLE "Lead" ADD COLUMN "region" TEXT;

-- CreateIndex
CREATE INDEX "Lead_country_idx" ON "Lead"("country");
