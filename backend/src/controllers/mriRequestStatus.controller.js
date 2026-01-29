import { MRIRequestStatus } from "@prisma/client";

const formatEnumLabel = (value) =>
    value
        .toLowerCase()
        .split("_")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

export const getMRIRequestStatuses = async (req, res) => {
    try {
        const statuses = Object.values(MRIRequestStatus).map((status) => ({
            value: status,
            label: formatEnumLabel(status),
        }));

        return res.status(200).json({
            success: true,
            data: statuses,
        });
    } catch (err) {
        console.error("Get MRI Request Statuses Error:", err);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch MRI request statuses",
        });
    }
};
