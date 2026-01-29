import { ReactNode } from "react"
/* =========================
   SHARED BASE TYPES
   ========================= */

export type UUID = string;
export type ISODateString = string;

/* =========================
   ENUMS
   ========================= */

export enum RoleType {
    GUEST = "GUEST",
    SUPER_ADMIN = "SUPER_ADMIN",
    ADMIN = "ADMIN",
    DOCTOR_INTERNAL = "DOCTOR_INTERNAL",
    DOCTOR_EXTERNAL = "DOCTOR_EXTERNAL",
    DOCTOR_ATTENDANT = "DOCTOR_ATTENDANT",
    HOSPITAL_ADMIN = "HOSPITAL_ADMIN",
}

export enum Gender {
    MALE = "MALE",
    FEMALE = "FEMALE",
    OTHER = "OTHER",
}

export enum MRIRequestStatus {
    REQUEST_PENDING = "REQUEST_PENDING",
    REQUEST_CONFIRMED = "REQUEST_CONFIRMED",
    PATIENT_CONTACTED = "PATIENT_CONTACTED",
    APPOINTMENT_CONFIRMED = "APPOINTMENT_CONFIRMED",
    MRI_SCAN_DONE = "MRI_SCAN_DONE",
    REPORT_GENERATED = "REPORT_GENERATED",
    NO_RESPONSE = "NO_RESPONSE",
    REQUEST_CANCELLED = "REQUEST_CANCELLED",
}

export type MRIRequestStatusOption = {
    value: MRIRequestStatus;
    label: string;
};

export enum MRIType {
    BRAIN = "BRAIN",
    SPINE_CERVICAL = "SPINE_CERVICAL",
    SPINE_DORSAL = "SPINE_DORSAL",
    SPINE_LUMBAR = "SPINE_LUMBAR",
    WHOLE_SPINE = "WHOLE_SPINE",
    KNEE = "KNEE",
    SHOULDER = "SHOULDER",
    HIP = "HIP",
    ANKLE = "ANKLE",
    ABDOMEN = "ABDOMEN",
    PELVIS = "PELVIS",
    MRCP = "MRCP",
    CARDIAC = "CARDIAC",
    ANGIO_BRAIN = "ANGIO_BRAIN",
    ANGIO_NECK = "ANGIO_NECK",
    BREAST = "BREAST",
    ORBIT = "ORBIT",
    IAC = "IAC",
    PITUITARY = "PITUITARY",
    WHOLE_BODY = "WHOLE_BODY",
    OTHER = "OTHER",
}

export type MRITypeOption = {
    // value: MRIRequestStatus;
    value: MRIType;
    label: string;
};

export enum AppointmentStatus {
    SCHEDULED = "SCHEDULED",
    RESCHEDULED = "RESCHEDULED",
    CANCELLED = "CANCELLED",
    COMPLETED = "COMPLETED",
}

export enum BillingStatus {
    PENDING = "PENDING",
    PAID = "PAID",
    REFUNDED = "REFUNDED",
}

export enum SettlementStatus {
    PENDING = "PENDING",
    APPROVED = "APPROVED",
    PAID = "PAID",
}

/* =========================
   USER & AUTH
   ========================= */

export interface Role {
    id: UUID;
    name: RoleType;
    createdAt: ISODateString;
}

export interface User {
    id: UUID;
    name: string;
    phone: string;
    email?: string | null;

    roleId: UUID;
    role: Role;

    createdAt: ISODateString;
    updatedAt: ISODateString;
}

export interface Session {
    id: UUID;
    userId: UUID;
    expiresAt: ISODateString;
}

/* =========================
   PATIENT
   ========================= */

export interface Patient {
    id: UUID;
    uhid: string;

    name: string;
    gender?: Gender | null;
    age?: number | null;

    phone: string;
    altPhone?: string;
    email?: string | null;

    address?: string | null;
    city?: string | null;
    state?: string | null;
    pincode?: string | null;

    userId?: UUID | null;

    createdAt: ISODateString;
    updatedAt: ISODateString;
}

/* =========================
   MRI REQUEST
   ========================= */

// export interface MRIRequest {
//     id: UUID;

//     patientId: UUID;
//     patientUhid: string;
//     patient?: Patient;

//     mriType: MRIType;
//     notes?: string | null;

//     status: MRIRequestStatus;

//     referredByDoctorId: UUID;
//     referredByDoctorName: string;

//     examinedByDoctorId?: UUID | null;
//     examinedByDoctorName?: string | null;

//     assignedToId?: UUID | null;
//     assignedToName?: string | null;

//     createdAt: ISODateString;
//     updatedAt: ISODateString;

//     appointment?: Appointment | null;
//     reports?: MRIReport[];
//     prescriptions?: Prescription[];
//     statusLogs?: MRIRequestStatusLog[];
// }

// export type MRIRequest = {
//     id: string;
//     patientId: string;
//     patientUhid: string;

//     mriType: MRITypeOption;
//     notes: string | null;
//     status: MRIRequestStatusOption;

//     referredByDoctorId: string;
//     referredByDoctorName: string;

//     examinedByDoctorId: string | null;
//     examinedByDoctorName: string | null;

//     assignedToId: string | null;
//     assignedToName: string | null;

//     createdAt: string; // ISO string
//     updatedAt: string; // ISO string

//     // 🔗 Relations (included via Prisma include)
//     patient: Patient;

//     referredByDoctor: User;
//     examinedByDoctor: User | null;
//     assignedTo: User | null;

//     appointment: Appointment | null;
//     reports: MRIReport[];
//     prescriptions: Prescription[];
// };

// export type CreateMriRequestPayload = {
//     patientName: string;
//     patientPhone: string;
//     patientAltPhone?: string;
//     patientUhid?: string;

//     patientGender?: "MALE" | "FEMALE" | "OTHER";
//     patientAge?: number | null;

//     // phone: string;
//     // altPhone?: string;
//     patientEmail?: string | null;

//     patientAddress?: string | null;
//     city?: string | null;
//     state?: string | null;
//     pincode?: string | null;

//     mriType: MRIType;
//     notes?: string | null;
//     createdAt?: string;
// };


/* =========================
   MRI REQUEST
   ========================= */

export type MRIRequest = {
    id: string;
    patientId?: string;      // now optional
    patientUhid?: string;    // now optional

    scans: MRIScan[];  // updated to array for multi-select
    notes: string | null;
    status: MRIRequestStatusOption;

    referredByDoctorId: string;
    referredByDoctorName: string;

    examinedByDoctorId: string | null;
    examinedByDoctorName: string | null;

    assignedToId: string | null;
    assignedToName: string | null;

    createdAt: string; // ISO string
    updatedAt: string; // ISO string

    // 🔗 Relations
    patient?: Patient;             // optional now
    referredByDoctor: User;
    examinedByDoctor: User | null;
    assignedTo: User | null;

    appointment: Appointment | null;
    reports: MRIReport[];
    prescriptions: Prescription[];
};

export type CreateMriRequestPayload = {
    patientName: string;
    patientPhone: string;
    patientAltPhone?: string;
    patientUhid?: string;

    patientGender?: "MALE" | "FEMALE" | "OTHER";
    patientAge?: number | null;

    patientEmail?: string | null;

    patientAddress?: string | null;
    city?: string | null;
    state?: string | null;
    pincode?: string | null;

    // mriType: MRIType[];   // updated to array for multi-select
    scans: string[];
    notes?: string | null;
    createdAt?: string;
};

// export type MRIScan = {
//     id: string;
//     scanType: MRIType;
//     bodyPartNote?: string | null;
//     status: "PENDING" | "SCHEDULED" | "COMPLETED" | "CANCELLED";
//     price?: number | null;
//     discount?: number | null;
//     finalPrice?: number | null;
//     createdAt: string;
//     updatedAt: string;
// };

export type MRIScan = {
    id: string;
    mriRequestId: string;
    scanPriceId: string;

    scanName: string;
    basePrice: number;

    discount?: number | null;
    finalPrice?: number | null;

    bodyPartNote?: string | null;
    status: "PENDING" | "SCHEDULED" | "COMPLETED" | "CANCELLED";

    createdAt: string;
    updatedAt: string;
};


export type MRIScanWithPrice = MRIScan & {
    scanPrice: {
        id: string;
        price: number;

        scan: {
            id: string;
            name: string;
            basePrice: number;
        };
    };
};


export type ScanWithPrice = {
    scanId: string;
    scanName: string;
    price: number;
    finalPrice: number;
};




/* =========================
   APPOINTMENT
   ========================= */

export interface Appointment {
    id: UUID;
    mriRequestId: UUID;

    scheduledAt: ISODateString;
    status: AppointmentStatus;

    examinedByDoctorName?: string;
    assignedToName?: string;

    place?: string;

    createdAt: ISODateString;
    updatedAt: ISODateString;

    billing?: Billing | null;
}

/* =========================
   PRESCRIPTION
   ========================= */

export interface Prescription {
    id: UUID;
    name?: string;
    mriRequestId: UUID;
    uploadedById: UUID;

    fileUrl: string;
    fileType?: string | null;
    notes?: string | null;

    createdAt: ISODateString;
}

/* =========================
   MRI REPORT
   ========================= */

export interface MRIReport {
    id: UUID;
    name?: string;
    mriRequestId: UUID;
    uploadedById: UUID;

    fileUrl: string;
    fileType?: string | null;
    version: number;

    sharedWithPatient: boolean;
    sharedWithDoctor: boolean;

    createdAt: ISODateString;
}

/* =========================
   REFERRAL & COMMISSION
   ========================= */

export interface ReferralPlan {
    id: UUID;
    name: string;
    description?: string | null;
    percentage: number;
    isActive: boolean;
    createdAt: ISODateString;
}

export interface DoctorReferralPlan {
    id: UUID;
    doctorId: UUID;
    referralPlanId: UUID;

    startDate: ISODateString;
    endDate?: ISODateString | null;

    isActive: boolean;
    createdAt: ISODateString;

    referralPlan?: ReferralPlan;
}

/* =========================
   BILLING & SETTLEMENT
   ========================= */

export interface Billing {
    id: UUID;
    appointmentId: UUID;

    amount: number;
    discount: number;
    finalAmount: number;

    status: BillingStatus;
    paymentMode?: string | null;
    invoiceNo?: string | null;

    createdAt: ISODateString;
}

export interface Settlement {
    id: UUID;
    billingId: UUID;
    doctorId: UUID;

    referralPlanId?: UUID | null;
    referralPercentage?: number | null;

    amount: number;
    status: SettlementStatus;
    paidAt?: ISODateString | null;

    createdAt: ISODateString;
}

/* =========================
   NOTIFICATIONS
   ========================= */

export interface Notification {
    id: UUID;
    userId: UUID;

    title: string;
    message: string;
    isRead: boolean;

    createdAt: ISODateString;
}

/* =========================
   STATUS LOGS
   ========================= */

export interface MRIRequestStatusLog {
    id: UUID;
    mriRequestId: UUID;
    status: MRIRequestStatusOption;

    changedById?: UUID | null;
    notes?: string | null;

    createdAt: ISODateString;
}


export interface TableColumn<T> {
    key: string
    header: ReactNode
    cell: (row: T) => ReactNode
    headerClassName?: string
    cellClassName?: string
    width?: string // 👈 add this
}