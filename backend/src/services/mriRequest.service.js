import { nanoid } from "nanoid";
import { MRIRequestStatus, MRIScanStatus } from "@prisma/client";
import { ROLES } from "../constants/constants.js";
import prisma from "../lib/prisma.js";
import { isAdmin, isDoctorAttendant, isDoctorExternal, isDoctorInternal, isHospitalAdmin, isSuperAdmin } from "../utils/roleAccess.utils.js";
import {
    formatMRIRequestStatus,
} from "../utils/mriEnums.utils.js";

const UHID_PREFIX = "NMCH|RD|";

const generateNextUhid = async (tx) => {
    const lastPatient = await tx.patient.findFirst({
        where: {
            uhid: { startsWith: UHID_PREFIX },
        },
        orderBy: {
            createdAt: "desc",
        },
        select: { uhid: true },
    });

    if (!lastPatient) {
        return `${UHID_PREFIX}0001`;
    }

    const lastNumber = parseInt(lastPatient.uhid.split("|").pop(), 10);
    const nextNumber = (lastNumber + 1).toString().padStart(4, "0");

    return `${UHID_PREFIX}${nextNumber}`;
};

// const getScanPriceMap = async (prismaTx) => {
//     const prices = await prismaTx.scanPrice.findMany();

//     return new Map(
//         prices.map(p => [p.scanType, p])
//     );
// };

const getScanPriceMap = async (prismaTx) => {
    const prices = await prismaTx.scanPrice.findMany({
        where: { isActive: true },
    });

    return new Map(
        prices.map(p => [p.scanId, p])
    );
};




// export const createMRIRequestService = async ({
//     patientUhid,
//     patientName,
//     patientPhone,
//     patientAltPhone,
//     patientEmail,
//     patientAddress,
//     city,
//     state,
//     pincode,

//     scans, // MRIType[]
//     notes,

//     referredByDoctorId,
//     referredByDoctorName,

//     user,
//     tx,
// }) => {
//     const prismaTx = tx || prisma;
//     const role = user?.role?.name;

//     // ✅ Validate scans
//     // if (!Array.isArray(scans) || scans.length === 0) {
//     //     throw new Error("At least one MRI scan is required");
//     // }

//     // const validScanTypes = Object.values(MRIType);
//     // for (const scan of scans) {
//     //     if (!validScanTypes.includes(scan)) {
//     //         throw new Error(`Invalid MRI scan type: ${scan}`);
//     //     }
//     // }


//     console.log("scans at createMRIRequestService:", scans)

//     // if (!Array.isArray(scans) || scans.length === 0) {
//     //     throw new Error("At least one MRI scan is required");
//     // }

//     // for (const scan of scans) {
//     //     if (!scan.scanId) {
//     //         throw new Error("Invalid scan payload");
//     //     }
//     // }

//     // ✅ Validate scans
//     if (!Array.isArray(scans) || scans.length === 0) {
//         throw new Error("At least one MRI scan is required");
//     }

//     // --------------------------------
//     // 2️⃣ Create MRI scans (SAME AS UPDATE)
//     // --------------------------------
//     const scanPrices = await prismaTx.scanPrice.findMany({
//         where: {
//             id: { in: scans }, // scans = scanPriceIds[]
//         },
//     });

//     if (scanPrices.length !== scans.length) {
//         throw new Error("One or more selected scans are invalid");
//     }

//     await prismaTx.mRIScan.createMany({
//         data: scanPrices.map(sp => ({
//             id: nanoid(12),
//             mriRequestId: mriRequest.id,

//             scanPriceId: sp.id,   // ✅ FK
//             scanName: sp.name,    // ✅ snapshot
//             basePrice: sp.price,  // ✅ snapshot
//             finalPrice: sp.price, // ✅ snapshot

//             status: MRIScanStatus.PENDING,
//         })),
//     });



//     // ✅ Role-based rules
//     const canAutoGenerateUhid =
//         isDoctorExternal(role) || isDoctorAttendant(role);

//     const mustProvideUhid =
//         isHospitalAdmin(role) || isDoctorInternal(role);

//     if (!canAutoGenerateUhid && !mustProvideUhid) {
//         throw new Error("You are not allowed to create MRI request");
//     }

//     if (mustProvideUhid && !patientUhid) {
//         throw new Error("Patient UHID is required");
//     }

//     // ✅ Find or create patient
//     let patient = null;

//     if (patientUhid) {
//         patient = await prismaTx.patient.findUnique({
//             where: { uhid: patientUhid },
//         });
//     }

//     if (!patient) {
//         if (!patientName || !patientPhone) {
//             throw new Error("Patient name and phone are required");
//         }

//         let finalUhid = patientUhid;
//         if (!finalUhid && canAutoGenerateUhid) {
//             finalUhid = await generateNextUhid(prismaTx);
//         }

//         patient = await prismaTx.patient.create({
//             data: {
//                 id: nanoid(12),
//                 // uhid: finalUhid,
//                 name: patientName,
//                 phone: patientPhone,
//                 altPhone: patientAltPhone ?? null,
//                 email: patientEmail ?? null,
//                 address: patientAddress ?? null,
//                 city: city ?? null,
//                 state: state ?? null,
//                 pincode: pincode ?? null,
//             },
//         });
//     }

//     // 1️⃣ Create MRI Request (parent)
//     const mriRequest = await prismaTx.mRIRequest.create({
//         data: {
//             id: nanoid(12),

//             // patientId: patient.id,
//             patient: {
//                 connect: { id: patient.id },
//             },
//             patientUhid: patient.uhid,

//             notes,
//             referredByDoctorName,

//             referredByDoctor: {
//                 connect: { id: referredByDoctorId },
//             },

//             status: MRIRequestStatus.REQUEST_CONFIRMED,

//             statusLogs: {
//                 create: {
//                     status: MRIRequestStatus.REQUEST_CONFIRMED,
//                     changedById: referredByDoctorId,
//                 },
//             },
//         },
//     });

//     // 2️⃣ Create MRI scans (child rows)
//     // await prismaTx.mRIScan.createMany({
//     //     data: scans.map((scanType) => ({
//     //         id: nanoid(12),
//     //         mriRequestId: mriRequest.id,
//     //         scanType,
//     //         status: MRIScanStatus.PENDING,
//     //     })),
//     // });

//     // const scanPriceMap = await getScanPriceMap(prismaTx);

//     // await prismaTx.mRIScan.createMany({
//     //     data: scans.map((scanType) => {
//     //         const priceRow = scanPriceMap.get(scanType);

//     //         if (!priceRow) {
//     //             throw new Error(`No price configured for scan type: ${scanType}`);
//     //         }

//     //         return {
//     //             id: nanoid(12),
//     //             mriRequestId: mriRequest.id,
//     //             scanType,
//     //             scanPriceId: priceRow.id,
//     //             price: priceRow.price,
//     //             finalPrice: priceRow.price,
//     //             status: MRIScanStatus.PENDING,
//     //         };
//     //     }),
//     // });

//     const scanPriceMap = await getScanPriceMap(prismaTx);

//     await prismaTx.mRIScan.createMany({
//         data: scans.map(({ scanId }) => {
//             const priceRow = scanPriceMap.get(scanId);

//             if (!priceRow) {
//                 throw new Error(`No price configured for scan`);
//             }

//             return {
//                 id: nanoid(12),
//                 mriRequestId: mriRequest.id,

//                 scanId: scanId,              // ✅ reference scan master
//                 scanName: priceRow.name,     // ✅ snapshot
//                 basePrice: priceRow.price,   // ✅ snapshot
//                 finalPrice: priceRow.price,  // ✅ snapshot

//                 scanPriceId: priceRow.id,
//                 status: MRIScanStatus.PENDING,
//             };
//         }),
//     });


//     // 3️⃣ Return full hydrated object
//     return prismaTx.mRIRequest.findUnique({
//         where: { id: mriRequest.id },
//         include: {
//             patient: true,
//             scans: {
//                 orderBy: { createdAt: "asc" },
//             },
//             prescriptions: true,
//             statusLogs: {
//                 orderBy: { createdAt: "asc" },
//             },
//         },
//     });
// };


export const createMRIRequestService = async ({
    patientUhid,
    patientName,
    patientPhone,
    patientAltPhone,
    patientEmail,
    patientAddress,
    city,
    state,
    pincode,

    scans, // string[] -> scanPriceIds
    notes,

    referredByDoctorId,
    referredByDoctorName,

    user,
    tx,
}) => {
    const prismaTx = tx || prisma;
    const role = user?.role?.name;

    // ----------------------------
    // 1️⃣ Validate scans
    // ----------------------------
    if (!Array.isArray(scans) || scans.length === 0) {
        throw new Error("At least one MRI scan is required");
    }

    // ----------------------------
    // 2️⃣ Role-based rules
    // ----------------------------
    const canAutoGenerateUhid =
        isDoctorExternal(role) || isDoctorAttendant(role);

    const mustProvideUhid =
        isHospitalAdmin(role) || isDoctorInternal(role);

    if (!canAutoGenerateUhid && !mustProvideUhid) {
        throw new Error("You are not allowed to create MRI request");
    }

    if (mustProvideUhid && !patientUhid) {
        throw new Error("Patient UHID is required");
    }

    // ----------------------------
    // 3️⃣ Find or create patient
    // ----------------------------
    let patient = null;

    if (patientUhid) {
        patient = await prismaTx.patient.findUnique({
            where: { uhid: patientUhid },
        });
    }

    if (!patient) {
        if (!patientName || !patientPhone) {
            throw new Error("Patient name and phone are required");
        }

        let finalUhid = patientUhid;
        if (!finalUhid && canAutoGenerateUhid) {
            finalUhid = await generateNextUhid(prismaTx);
        }

        patient = await prismaTx.patient.create({
            data: {
                id: nanoid(12),
                uhid: finalUhid,
                name: patientName,
                phone: patientPhone,
                altPhone: patientAltPhone ?? null,
                email: patientEmail ?? null,
                address: patientAddress ?? null,
                city: city ?? null,
                state: state ?? null,
                pincode: pincode ?? null,
            },
        });
    }

    // ----------------------------
    // 4️⃣ Create MRI Request (PARENT)
    // ----------------------------
    const mriRequest = await prismaTx.mRIRequest.create({
        data: {
            id: nanoid(12),

            patient: {
                connect: { id: patient.id },
            },
            patientUhid: patient.uhid,

            notes,
            referredByDoctorName,

            referredByDoctor: {
                connect: { id: referredByDoctorId },
            },

            status: MRIRequestStatus.REQUEST_CONFIRMED,

            statusLogs: {
                create: {
                    status: MRIRequestStatus.REQUEST_CONFIRMED,
                    changedById: referredByDoctorId,
                },
            },
        },
    });

    // ----------------------------
    // 5️⃣ Fetch scan prices
    // ----------------------------
    const scanPrices = await prismaTx.scanPrice.findMany({
        where: {
            id: { in: scans }, // scans = scanPriceIds[]
        },
    });

    if (scanPrices.length !== scans.length) {
        throw new Error("One or more selected scans are invalid");
    }

    // ----------------------------
    // 6️⃣ Create MRI Scans (CHILD)
    // ----------------------------
    await prismaTx.mRIScan.createMany({
        data: scanPrices.map(sp => ({
            id: nanoid(12),
            mriRequestId: mriRequest.id,

            scanPriceId: sp.id,   // FK
            scanName: sp.name,    // snapshot
            basePrice: sp.price,
            finalPrice: sp.price,

            status: MRIScanStatus.PENDING,
        })),
    });

    // ----------------------------
    // 7️⃣ Return hydrated response
    // ----------------------------
    return prismaTx.mRIRequest.findUnique({
        where: { id: mriRequest.id },
        include: {
            patient: true,
            scans: {
                orderBy: { createdAt: "asc" },
            },
            prescriptions: true,
            statusLogs: {
                orderBy: { createdAt: "asc" },
            },
        },
    });
};


export const createQuickMRIRequestService = async ({
    user,
    tx,
}) => {
    const prismaTx = tx || prisma;
    const role = user?.role?.name;

    // Allowed roles (adjust if needed)
    // if (
    //     !isDoctorExternal(role) &&
    //     !isDoctorAttendant(role) &&
    //     !isHospitalAdmin(role)
    // ) {
    //     throw new Error("You are not allowed to create quick MRI request");
    // }

    const mriRequest = await prismaTx.mRIRequest.create({
        data: {
            id: nanoid(12),
            referredByDoctorName: user.name,
            referredByDoctor: {
                connect: { id: user.id },
            },
            status: MRIRequestStatus.REQUEST_PENDING,
            statusLogs: {
                create: {
                    status: MRIRequestStatus.REQUEST_PENDING,
                    changedById: user.id,
                },
            },
        },
    });

    return mriRequest;
};



//////////////////////
// LIST (filters)
//////////////////////
export const getMRIRequests = async ({ user, filters = {}, filterType = "AND" }) => {
    const role = user.role.name;
    const userId = user.id;

    // -------------------------------
    // 1️⃣ Role-based base filter
    // -------------------------------
    let baseFilter = {};

    if (isDoctorExternal(role) || isDoctorInternal(role)) {
        baseFilter = { referredByDoctorId: userId };
    } else if (
        isHospitalAdmin(role) ||
        isDoctorAttendant(role) ||
        isSuperAdmin(role) ||
        isAdmin(role)
    ) {
        baseFilter = {};
    } else {
        throw new Error("You are not allowed to access MRI requests");
    }

    // -------------------------------
    // 2️⃣ Dynamic filters
    // -------------------------------
    const dynamicFilters = [];
    const { status, mriType, patientName, patientUhid, fromDate, toDate, search } = filters;

    if (status) dynamicFilters.push({ status });
    if (mriType) dynamicFilters.push({ mriType });

    if (patientName) dynamicFilters.push({ patient: { name: { contains: patientName, mode: "insensitive" } } });
    if (patientUhid) dynamicFilters.push({ patientUhid });

    if (fromDate && toDate) {
        const start = new Date(fromDate);
        const end = new Date(toDate);
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        dynamicFilters.push({ createdAt: { gte: start, lte: end } });
    }

    if (search) {
        dynamicFilters.push({
            OR: [
                { notes: { contains: search, mode: "insensitive" } },
                { patient: { name: { contains: search, mode: "insensitive" } } },
                { patient: { phone: { contains: search, mode: "insensitive" } } },
                { patient: { email: { contains: search, mode: "insensitive" } } },
                { patientUhid: { contains: search } },
            ],
        });
    }

    // -------------------------------
    // 3️⃣ Combine filters
    // -------------------------------
    const whereClause =
        dynamicFilters.length > 0
            ? { ...baseFilter, [filterType === "OR" ? "OR" : "AND"]: dynamicFilters }
            : baseFilter;

    // -------------------------------
    // 4️⃣ Query DB
    // -------------------------------
    const requests = await prisma.mRIRequest.findMany({
        where: whereClause,
        include: {
            patient: true,
            scans: true,
            referredByDoctor: true,
            examinedByDoctor: true,
            assignedTo: true,
            appointment: {
                include: {
                    billing: true,
                },
            },
            reports: true,
            prescriptions: true,
        },
        orderBy: { createdAt: "desc" },
    });

    // -------------------------------
    // 5️⃣ Format status & mriType for frontend
    // -------------------------------
    return requests.map((req) => ({
        ...req,
        status: formatMRIRequestStatus(req.status),
        // mriType: formatMRIType(req.mriType),
    }));
};


//////////////////////
// GET BY ID
//////////////////////
export const getMRIRequestById = async ({ id, user }) => {
    const role = user.role.name;
    const userId = user.id;

    // -------------------------------
    // 1️⃣ Base filter based on role
    // -------------------------------
    let baseFilter = { id };

    if (isDoctorExternal(role) || isDoctorInternal(role)) {
        baseFilter.referredByDoctorId = userId;
    } else if (
        isHospitalAdmin(role) ||
        isDoctorAttendant(role) ||
        isSuperAdmin(role) ||
        isAdmin(role)
    ) {
        baseFilter = { id };
    } else {
        throw new Error("You are not allowed to access this MRI request");
    }

    // -------------------------------
    // 2️⃣ Fetch MRI request
    // -------------------------------
    const request = await prisma.mRIRequest.findFirst({
        where: baseFilter,
        include: {
            patient: true,
            scans: true,
            referredByDoctor: true,
            examinedByDoctor: true,
            assignedTo: true,
            appointment: {
                include: {
                    billing: true,
                },
            },
            reports: true,
            prescriptions: true,
            statusLogs: true,
        },
    });

    if (!request) {
        throw new Error("MRI request not found or access denied");
    }

    // -------------------------------
    // 3️⃣ Format enums for frontend
    // -------------------------------
    return {
        ...request,
        status: formatMRIRequestStatus(request.status),
        // mriType: formatMRIType(request.mriType),
    };
};


// helper to parse age safely
const parseAge = (value) => {
    if (value === undefined || value === null || value === "") return null;
    const age = Number(value);
    if (!Number.isInteger(age) || age < 0 || age > 120) {
        throw new Error("Invalid patient age");
    }
    return age;
};


export const updateMRIRequest = async ({
    id,
    updates,
    patientUpdates,
    user,
    tx,
}) => {
    const prismaTx = tx || prisma;
    const role = user?.role?.name;
    const userId = user?.id;

    // console.log("req inside updateMrirequest service")
    // console.log("updates inside updateMrirequest service", updates)
    // console.log("patientUpdates inside updateMrirequest service", patientUpdates)

    // console.log("USER OBJECT:", user);
    // console.log("USER ROLE:", user?.role);
    // console.log("USER ROLE NAME:", user?.role?.name);



    const MRI_SCAN_DONE = "MRI_SCAN_DONE";
    const MRI_TECHNICIAN_ROLE = "MRI_TECHNICIAN";
    const REPORT_GENERATED = "REPORT_GENERATED";

    // ----------------------------
    // 🔐 STATUS-SPECIFIC ROLE CHECK
    // ----------------------------
    if (
        updates?.status === MRI_SCAN_DONE &&
        role !== MRI_TECHNICIAN_ROLE
    ) {
        throw new Error(
            "Only MRI Technicians are allowed to mark MRI scan as done"
        );
    }

    // ----------------------------
    // 🔐 STATUS TRANSITION CHECK FOR REPORTS_GENERATED
    // ----------------------------
    if (updates?.status === REPORT_GENERATED) {
        const currentMRI = await prismaTx.mRIRequest.findUnique({
            where: { id },
            select: { status: true },
        });

        if (!currentMRI) {
            throw new Error("MRI request not found");
        }

        if (currentMRI.status !== MRI_SCAN_DONE) {
            throw new Error(
                "Reports can only be added after MRI scan is marked as done"
            );
        }
    }

    // ----------------------------
    // 1️⃣ Role-based access
    // ----------------------------
    let where = { id };

    if (isDoctorExternal(role) || isDoctorInternal(role)) {
        where.referredByDoctorId = userId;
    } else if (
        isHospitalAdmin(role) ||
        isDoctorAttendant(role) ||
        isSuperAdmin(role) ||
        isAdmin(role)
    ) {
        where = { id };
    } else {
        throw new Error("You are not allowed to update this MRI request");
    }

    // ----------------------------
    // 2️⃣ Patient mapping (FIXED FOR UHID SOURCE)
    // ----------------------------
    const patientFieldMap = {
        patientName: "name",
        patientPhone: "phone",
        patientAltPhone: "altPhone",
        patientEmail: "email",
        patientAddress: "address",
        patientAge: "age",
        patientGender: "gender",
        city: "city",
        state: "state",
    };

    const patientData = {};

    for (const [key, value] of Object.entries(patientUpdates || {})) {
        if (key === "patientAge") {
            const age = Number(value);
            patientData.age = Number.isInteger(age) ? age : null;
            continue;
        }

        if (key === "patientGender") {
            if (value === "MALE" || value === "FEMALE" || value === "OTHER") {
                patientData.gender = value;
            } else {
                patientData.gender = null; // ✅ IMPORTANT
            }
            continue;
        }

        if (patientFieldMap[key]) {
            // prevent empty strings from going to DB
            patientData[patientFieldMap[key]] =
                value === "" ? null : value;
        }
    }


    // ✅ IMPORTANT: Pull UHID from updates (not patientUpdates)
    if (updates?.patientUhid) {
        patientData.uhid = updates.patientUhid;
    }


    // ----------------------------
    // 3️⃣ Update MRIRequest fields
    // ----------------------------
    const allowedMRIFields = [
        "notes",
        "status",
        "referredByDoctorName",
        "examinedByDoctorName",
        "assignedToName",
    ];

    const mriData = {};
    for (const key of allowedMRIFields) {
        if (updates[key] !== undefined) {
            mriData[key] = updates[key];
        }
    }

    const updated = await prismaTx.mRIRequest.updateMany({
        where,
        data: mriData,
    });

    if (updated.count === 0) {
        throw new Error("MRI request not found or access denied");
    }


    // ----------------------------
    // 4️⃣ Update scans (NEW SCAN PRICE BASED LOGIC)
    // ----------------------------
    const incomingScanPriceIds =
        Array.isArray(updates?.scans) && updates.scans.length
            ? updates.scans
            : null;

    if (incomingScanPriceIds) {
        // 1️⃣ Fetch existing scans
        const existingScans = await prismaTx.mRIScan.findMany({
            where: { mriRequestId: id },
        });

        const existingScanPriceIds = new Set(
            existingScans.map(s => s.scanPriceId)
        );
        const incomingSet = new Set(incomingScanPriceIds);

        // 2️⃣ Delete removed scans (except completed)
        const scansToDelete = existingScans.filter(
            s =>
                !incomingSet.has(s.scanPriceId) &&
                s.status !== MRIScanStatus.COMPLETED
        );

        if (scansToDelete.length) {
            await prismaTx.mRIScan.deleteMany({
                where: {
                    id: { in: scansToDelete.map(s => s.id) },
                },
            });
        }

        // 3️⃣ Identify new scans
        const scansToCreate = incomingScanPriceIds.filter(
            id => !existingScanPriceIds.has(id)
        );

        if (scansToCreate.length) {
            // 4️⃣ Fetch ScanPrice rows
            const scanPrices = await prismaTx.scanPrice.findMany({
                where: {
                    id: { in: scansToCreate },
                },
            });

            if (scanPrices.length !== scansToCreate.length) {
                throw new Error("One or more selected scans are invalid");
            }

            // 5️⃣ Create MRIScan rows
            await prismaTx.mRIScan.createMany({
                data: scanPrices.map(sp => ({
                    id: nanoid(12),
                    mriRequestId: id,
                    scanPriceId: sp.id,

                    // ✅ schema-aligned fields
                    scanName: sp.name,
                    basePrice: sp.price,
                    finalPrice: sp.price,

                    status: MRIScanStatus.PENDING,
                })),
            });

        }
    }



    // ----------------------------
    // 5️⃣ Patient create / update
    // ----------------------------
    let shouldAutoConfirmRequest = false;

    if (Object.keys(patientData).length) {
        // Mandatory fields check
        if (!patientData.name || !patientData.phone) {
            throw new Error("Patient name and phone are required to proceed");
        }

        // Check if patient already exists by UHID or phone
        const existingPatient = await prismaTx.patient.findFirst({
            where: {
                OR: [
                    { uhid: patientData.uhid },
                    { phone: patientData.phone },
                ],
            },
        });

        let patientId;

        if (existingPatient) {
            // If patient exists, reuse
            patientId = existingPatient.id;

            // Optionally, update missing fields
            await prismaTx.patient.update({
                where: { id: patientId },
                data: {
                    ...patientData,
                },
            });

            // Ensure UHID is linked to MRI request
            await prismaTx.mRIRequest.update({
                where: { id },
                data: { patientId, patientUhid: patientData.uhid },
            });

            shouldAutoConfirmRequest = true;

        } else {
            // Create new patient
            const newPatient = await prismaTx.patient.create({
                data: {
                    id: nanoid(12),
                    ...patientData,
                },
            });

            patientId = newPatient.id;

            // Link MRI request to patient
            await prismaTx.mRIRequest.update({
                where: { id },
                data: { patientId, patientUhid: newPatient.uhid },
            });

            shouldAutoConfirmRequest = true;
        }
    }

    // ----------------------------
    // 6️⃣ AUTO STATUS UPDATE (KEY LOGIC)
    // ----------------------------
    if (shouldAutoConfirmRequest) {
        const mri = await prismaTx.mRIRequest.findUnique({
            where: { id },
            select: { status: true },
        });

        if (mri?.status === "REQUEST_PENDING") {
            await prismaTx.mRIRequest.update({
                where: { id },
                data: { status: "REQUEST_CONFIRMED" },
            });

            await prismaTx.mRIRequestStatusLog.create({
                data: {
                    mriRequestId: id,
                    status: "REQUEST_CONFIRMED",
                    changedById: userId,
                    notes: "Patient UHID linked",
                },
            });
        }
    }

    // ----------------------------
    // 7️⃣ Manual status log
    // ----------------------------
    if (updates.status) {
        await prismaTx.mRIRequestStatusLog.create({
            data: {
                mriRequestId: id,
                status: updates.status,
                changedById: userId,
                notes: updates.notes ?? null,
            },
        });
    }

    // ----------------------------
    // 8️⃣ Return full request
    // ----------------------------
    return prismaTx.mRIRequest.findUnique({
        where: { id },
        include: {
            patient: true,
            scans: true,
            referredByDoctor: true,
            examinedByDoctor: true,
            assignedTo: true,
            appointment: true,
            reports: true,
            prescriptions: true,
            statusLogs: true,
        },
    });
};

export const assignMRIRequest = async (id, { assignedToId, assignedToName }, user) => {
    return prisma.mRIRequest.update({
        where: { id },
        data: {
            assignedToId,
            assignedToName,
            statusLogs: {
                create: {
                    status: MRIRequestStatus.REQUEST_RECEIVED,
                    changedById: user.id,
                    notes: "Assigned to staff",
                },
            },
        },
    });
};

//////////////////////
// STATUS UPDATE
//////////////////////
export const updateMRIRequestStatus = async (
    id,
    { status, notes, examinedByDoctorId, examinedByDoctorName },
    user
) => {
    return prisma.mRIRequest.update({
        where: { id },
        data: {
            status,
            ...(examinedByDoctorId && {
                examinedByDoctorId,
                examinedByDoctorName,
            }),
            statusLogs: {
                create: {
                    status,
                    changedById: user.id,
                    notes,
                },
            },
        },
    });
};
