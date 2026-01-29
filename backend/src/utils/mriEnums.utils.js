import { MRIRequestStatus } from "@prisma/client";

/* ----------------------------------
   STATUS
---------------------------------- */
export const MRI_REQUEST_STATUS_LABELS = {
    [MRIRequestStatus.REQUEST_PENDING]: "Request Pending",
    [MRIRequestStatus.REQUEST_CONFIRMED]: "Request Confirmed",
    [MRIRequestStatus.PATIENT_CONTACTED]: "Patient Contacted",
    [MRIRequestStatus.APPOINTMENT_CONFIRMED]: "Appointment Confirmed",
    [MRIRequestStatus.MRI_SCAN_DONE]: "MRI Scan Done",
    [MRIRequestStatus.REPORT_GENERATED]: "Report Generated",
    [MRIRequestStatus.NO_RESPONSE]: "No Response",
    [MRIRequestStatus.REQUEST_CANCELLED]: "Request Cancelled",
};

export const formatMRIRequestStatus = (status) => ({
    value: status,
    label: MRI_REQUEST_STATUS_LABELS[status] || status,
});

/* ----------------------------------
   MRI TYPE
---------------------------------- */
// export const MRI_TYPE_LABELS = {
//     BRAIN: "Brain",
//     SPINE_CERVICAL: "Spine Cervical",
//     SPINE_DORSAL: "Spine Dorsal",
//     SPINE_LUMBAR: "Spine Lumbar",
//     WHOLE_SPINE: "Whole Spine",

//     KNEE: "Knee",
//     SHOULDER: "Shoulder",
//     HIP: "Hip",
//     ANKLE: "Ankle",

//     ABDOMEN: "Abdomen",
//     PELVIS: "Pelvis",
//     MRCP: "MRCP",

//     CARDIAC: "Cardiac",

//     ANGIO_BRAIN: "Angio Brain",
//     ANGIO_NECK: "Angio Neck",

//     BREAST: "Breast",

//     ORBIT: "Orbit",
//     IAC: "IAC",
//     PITUITARY: "Pituitary",

//     WHOLE_BODY: "Whole Body",

//     OTHER: "Other",
// };

// export const formatMRIType = (type) => ({
//     value: type,
//     label: MRI_TYPE_LABELS[type] || type,
// });
