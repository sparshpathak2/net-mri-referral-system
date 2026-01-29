// export const statusColors: Record<string, string> = {
//   New: "bg-blue-100 text-blue-800 border border-blue-300",
//   Contacted: "bg-purple-100 text-purple-800 border border-purple-300",
//   Interested: "bg-pink-100 text-pink-800 border border-pink-300",
//   "Test Drive Scheduled": "bg-yellow-100 text-yellow-800 border border-yellow-300",
//   Negotiation: "bg-orange-100 text-orange-800 border border-orange-300",
//   Booked: "bg-indigo-100 text-indigo-800 border border-indigo-300",
//   Converted: "bg-green-100 text-green-800 border border-green-300",
//   Lost: "bg-red-100 text-red-800 border border-red-300",
// }

import { MRIRequestStatus, MRIType } from "@/lib/types";

export const leadStatusColors: Record<string, string> = {
    New: "bg-blue-500 text-white",
    Contacted: "bg-purple-500 text-white",
    Interested: "bg-pink-500 text-white",
    "Test Drive Scheduled": "bg-yellow-500 text-white",
    Negotiation: "bg-orange-500 text-white",
    Booked: "bg-indigo-500 text-white",
    Converted: "bg-green-500 text-white",
    Lost: "bg-red-500 text-white",
}

export const leadCategoryColors: Record<string, string> = {
    COLD: "bg-blue-100 text-blue-600 font-bold border border-blue-600",
    WARM: "bg-yellow-100 text-yellow-600 font-bold border border-yellow-600",
    HOT: "bg-red-100 text-red-600 font-bold border border-red-600",
}

// export const statusColors: Record<string, string> = {
//     "New": "bg-blue-100 text-blue-700",
//     "Contacted": "bg-yellow-100 text-yellow-700",
//     "Interested": "bg-pink-100 text-pink-700",
//     "Test Drive Scheduled": "bg-purple-100 text-purple-700",
//     "Negotiation": "bg-orange-100 text-orange-700",
//     "Booked": "bg-emerald-100 text-emerald-700",
//     "Converted": "bg-green-100 text-green-700",
//     "Lost": "bg-red-100 text-red-700",
// };

export const activityTypeColors: Record<string, string> = {
    "LEAD_ADDED": "bg-blue-100 text-blue-800 border border-blue-300",
    "COMMENT": "bg-gray-100 text-gray-800 border border-gray-300",
    "CALL": "bg-purple-100 text-purple-800 border border-purple-300",
    "MEETING": "bg-pink-100 text-pink-800 border border-pink-300",
    "TEST_DRIVE": "bg-yellow-100 text-yellow-800 border border-yellow-300",
    "STATUS_UPDATE": "bg-orange-100 text-orange-800 border border-orange-300",
    "CATEGORY_UPDATE": "bg-amber-100 text-amber-800 border border-amber-300",
    "ASSIGNMENT": "bg-indigo-100 text-indigo-800 border border-indigo-300",
    "CALLBACK": "bg-green-100 text-green-800 border border-green-300",
    "FINANCE": "bg-red-100 text-red-800 border border-red-300",
    "EMAIL": "bg-emerald-100 text-emerald-800 border border-emerald-300",
    "OTHER": "bg-gray-100 text-gray-800 border border-gray-300",
};

export const avatarBgColors = [
    "bg-red-500",
    "bg-blue-500",
    "bg-green-500",
    "bg-yellow-500",
    "bg-purple-500",
    "bg-pink-500",
    "bg-indigo-500",
]

// const activityColors: Record<string, string> = {
//   COMMENT: "bg-yellow-100 text-yellow-600",
//   CALL: "bg-green-100 text-green-600",
//   MEETING: "bg-purple-100 text-purple-600",
//   TEST_DRIVE: "bg-orange-100 text-orange-600",
//   STATUS_UPDATE: "bg-blue-100 text-blue-600",
//   ASSIGNMENT: "bg-pink-100 text-pink-600",
//   CALLBACK: "bg-indigo-100 text-indigo-600",
//   FINANCE: "bg-teal-100 text-teal-600",
//   EMAIL: "bg-red-100 text-red-600",
//   OTHER: "bg-gray-100 text-gray-600",
// };

export const leadCategory = ["COLD", "WARM", "HOT"]


export const mriStatusColors: Record<string, string> = {
    REQUEST_CREATED: "bg-blue-100 text-blue-700",
    REQUEST_RECEIVED: "bg-indigo-100 text-indigo-700",
    PATIENT_CONTACTED: "bg-yellow-100 text-yellow-700",
    APPOINTMENT_CONFIRMED: "bg-purple-100 text-purple-700",
    MRI_SCAN_DONE: "bg-green-100 text-green-700",
    NO_RESPONSE: "bg-orange-100 text-orange-700",
    REQUEST_CANCELLED: "bg-red-100 text-red-700",
};

/* ----------------------------------
   STATUS LABELS
---------------------------------- */
export const MRI_REQUEST_STATUS_LABELS: Record<MRIRequestStatus, string> = {
    [MRIRequestStatus.REQUEST_PENDING]: "Request Pending",
    [MRIRequestStatus.REQUEST_CONFIRMED]: "Request Confirmed",
    [MRIRequestStatus.PATIENT_CONTACTED]: "Patient Contacted",
    [MRIRequestStatus.APPOINTMENT_CONFIRMED]: "Appointment Confirmed",
    [MRIRequestStatus.MRI_SCAN_DONE]: "MRI Scan Done",
    [MRIRequestStatus.REPORT_GENERATED]: "Report Generated",
    [MRIRequestStatus.NO_RESPONSE]: "No Response",
    [MRIRequestStatus.REQUEST_CANCELLED]: "Request Cancelled",
};

/* ----------------------------------
   MRI TYPE LABELS
---------------------------------- */
// export const MRI_TYPE_LABELS: Record<MRIType, string> = {
//     [MRIType.BRAIN]: "Brain",
//     [MRIType.SPINE_CERVICAL]: "Spine Cervical",
//     [MRIType.SPINE_DORSAL]: "Spine Dorsal",
//     [MRIType.SPINE_LUMBAR]: "Spine Lumbar",
//     [MRIType.WHOLE_SPINE]: "Whole Spine",

//     [MRIType.KNEE]: "Knee",
//     [MRIType.SHOULDER]: "Shoulder",
//     [MRIType.HIP]: "Hip",
//     [MRIType.ANKLE]: "Ankle",

//     [MRIType.ABDOMEN]: "Abdomen",
//     [MRIType.PELVIS]: "Pelvis",
//     [MRIType.MRCP]: "MRCP",

//     [MRIType.CARDIAC]: "Cardiac",

//     [MRIType.ANGIO_BRAIN]: "Angio Brain",
//     [MRIType.ANGIO_NECK]: "Angio Neck",

//     [MRIType.BREAST]: "Breast",

//     [MRIType.ORBIT]: "Orbit",
//     [MRIType.IAC]: "IAC",
//     [MRIType.PITUITARY]: "Pituitary",

//     [MRIType.WHOLE_BODY]: "Whole Body",
//     [MRIType.OTHER]: "Other",
// };