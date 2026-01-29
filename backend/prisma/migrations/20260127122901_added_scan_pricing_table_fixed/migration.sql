-- AlterTable
ALTER TABLE "MRIScan" ADD COLUMN     "scanPriceId" TEXT;

-- AddForeignKey
ALTER TABLE "MRIScan" ADD CONSTRAINT "MRIScan_scanPriceId_fkey" FOREIGN KEY ("scanPriceId") REFERENCES "ScanPrice"("id") ON DELETE SET NULL ON UPDATE CASCADE;
