-- CreateTable
CREATE TABLE "ScanPrice" (
    "id" TEXT NOT NULL,
    "scanType" "MRIType" NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScanPrice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ScanPrice_scanType_key" ON "ScanPrice"("scanType");
