/*
  Warnings:

  - You are about to drop the column `price` on the `MRIScan` table. All the data in the column will be lost.
  - You are about to drop the column `scanType` on the `MRIScan` table. All the data in the column will be lost.
  - You are about to drop the column `scanType` on the `ScanPrice` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[name]` on the table `ScanPrice` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[code]` on the table `ScanPrice` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `basePrice` to the `MRIScan` table without a default value. This is not possible if the table is not empty.
  - Added the required column `scanName` to the `MRIScan` table without a default value. This is not possible if the table is not empty.
  - Made the column `scanPriceId` on table `MRIScan` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `name` to the `ScanPrice` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "MRIScan" DROP CONSTRAINT "MRIScan_scanPriceId_fkey";

-- DropIndex
DROP INDEX "MRIScan_scanType_idx";

-- DropIndex
DROP INDEX "ScanPrice_scanType_key";

-- AlterTable
ALTER TABLE "MRIScan" DROP COLUMN "price",
DROP COLUMN "scanType",
ADD COLUMN     "basePrice" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "scanName" TEXT NOT NULL,
ALTER COLUMN "scanPriceId" SET NOT NULL;

-- AlterTable
ALTER TABLE "ScanPrice" DROP COLUMN "scanType",
ADD COLUMN     "code" TEXT,
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "name" TEXT NOT NULL;

-- DropEnum
DROP TYPE "MRIType";

-- CreateIndex
CREATE INDEX "MRIScan_scanPriceId_idx" ON "MRIScan"("scanPriceId");

-- CreateIndex
CREATE UNIQUE INDEX "ScanPrice_name_key" ON "ScanPrice"("name");

-- CreateIndex
CREATE UNIQUE INDEX "ScanPrice_code_key" ON "ScanPrice"("code");

-- AddForeignKey
ALTER TABLE "MRIScan" ADD CONSTRAINT "MRIScan_scanPriceId_fkey" FOREIGN KEY ("scanPriceId") REFERENCES "ScanPrice"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
