import prisma from "../lib/prisma.js";
import { nanoid } from "nanoid";

/**
 * Create a new scan price
 */
export const createScanPriceService = async ({ name, price }) => {
    if (!name || price == null) {
        throw new Error("name and price are required");
    }

    return prisma.scanPrice.create({
        data: {
            id: nanoid(12),
            name,      // renamed from scanType → name
            price,
        },
    });
};

/**
 * Get all scan prices
 */
export const getAllScanPricesService = async () => {
    return prisma.scanPrice.findMany({
        orderBy: { name: "asc" }, // use 'name' instead of non-existent 'scanType'
    });
};

/**
 * Get scan price by ID
 */
export const getScanPriceByIdService = async (id) => {
    const scanPrice = await prisma.scanPrice.findUnique({
        where: { id },
    });

    if (!scanPrice) throw new Error("Scan price not found");
    return scanPrice;
};

/**
 * Update scan price
 */
export const updateScanPriceService = async ({ id, price }) => {
    if (!id || price == null) {
        throw new Error("id and price are required");
    }

    return prisma.scanPrice.update({
        where: { id },
        data: { price },
    });
};

/**
 * Delete scan price
 */
export const deleteScanPriceService = async (id) => {
    if (!id) throw new Error("id is required");

    return prisma.scanPrice.delete({
        where: { id },
    });
};

/**
 * Get scan prices by MRI Request
 */
export const getScanPricesByMriRequestService = async (mriRequestId) => {
    if (!mriRequestId) throw new Error("MRI Request ID is required");

    const scans = await prisma.mRIScan.findMany({
        where: { mriRequestId },
        include: {
            scanPrice: true, // may be null
        },
    });

    return scans.map((s) => ({
        name: s.scanPrice?.name ?? "UNKNOWN", // renamed scanType → name
        price: s.scanPrice?.price ?? 0,
        finalPrice: s.price ?? s.scanPrice?.price ?? 0,
    }));
};
