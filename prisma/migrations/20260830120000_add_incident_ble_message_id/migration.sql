-- AlterTable
ALTER TABLE "incidents" ADD COLUMN "bleMessageId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "incidents_bleMessageId_key" ON "incidents"("bleMessageId");
