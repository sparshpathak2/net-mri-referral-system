import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { IconFlame, IconTemperature, IconSnowflake } from "@tabler/icons-react";
import { avatarBgColors } from "@/app/constants/constants";
import { format, isToday, isYesterday, parseISO } from "date-fns";
import {
  MRI_REQUEST_STATUS_LABELS,
  // MRI_TYPE_LABELS,
} from "@/app/constants/constants";
import { MRIRequestStatus, MRIType } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const renderCategoryIcon = (leadCategory: "HOT" | "WARM" | "COLD") => {
  switch (leadCategory) {
    case "HOT":
      return <IconFlame size={14} className="text-red-500" />;
    case "WARM":
      return <IconTemperature size={14} className="text-amber-500" />;
    case "COLD":
      return <IconSnowflake size={14} className="text-blue-500" />;
    default:
      return null;
  }
};

export function stringToColorIndex(str: string) {
  let hash = 0;
  for (let i = 0; i < str?.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % avatarBgColors.length;
}

export const formatNotificationDate = (dateString: string) => {
  const date = parseISO(dateString); // convert string to Date

  if (isToday(date)) {
    return `Today, ${format(date, "h:mm a")}`;
  }

  if (isYesterday(date)) {
    return `Yesterday, ${format(date, "h:mm a")}`;
  }

  return `${format(date, "EEEE")}, ${format(date, "h:mm a")}`; // Monday, 8:30 AM
};

export const formatDateTime = (value?: string | Date) => {
  if (!value) return "-";

  let date: Date;

  if (typeof value === "string") {
    // Manually parse to avoid timezone issues
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (match) {
      // Create date using local time components
      date = new Date(
        parseInt(match[1]), // year
        parseInt(match[2]) - 1, // month (0-indexed)
        parseInt(match[3]), // day
        parseInt(match[4]), // hours
        parseInt(match[5]), // minutes
        0, // seconds
        0  // milliseconds
      );
    } else {
      date = new Date(value);
    }
  } else {
    date = value;
  }

  return date
    .toLocaleString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .replace(/\s(am|pm)$/i, (match) => match.toUpperCase());
};

export const formatMRIRequestStatus = (status?: MRIRequestStatus | null) => {
  if (!status) return null;

  return {
    value: status,
    label: MRI_REQUEST_STATUS_LABELS[status] ?? status,
  };
};

// export const formatMRIType = (type?: MRIType | null) => {
//   if (!type) return null;

//   return {
//     value: type,
//     label: MRI_TYPE_LABELS[type] ?? type,
//   };
// };

export const formatScan = (scan?: { id: string; scanName: string } | null) => {
  if (!scan) return null;

  return {
    value: scan.id,
    label: scan.scanName,
  };
};




import { RoleType } from "@/lib/types";

/* ---------- Atomic checks ---------- */

export const isSuperAdmin = (role?: RoleType | null) =>
  role === RoleType.SUPER_ADMIN;

export const isAdmin = (role?: RoleType | null) =>
  role === RoleType.ADMIN;

export const isDoctorInternal = (role?: RoleType | null) =>
  role === RoleType.DOCTOR_INTERNAL;

export const isDoctorExternal = (role?: RoleType | null) =>
  role === RoleType.DOCTOR_EXTERNAL;

export const isDoctorAttendant = (role?: RoleType | null) =>
  role === RoleType.DOCTOR_ATTENDANT;

export const isHospitalAdmin = (role?: RoleType | null) =>
  role === RoleType.HOSPITAL_ADMIN;

/* ---------- Composite helpers ---------- */

/** Any doctor (internal + external) */
export const isAnyDoctor = (role?: RoleType | null) =>
  role === RoleType.DOCTOR_INTERNAL ||
  role === RoleType.DOCTOR_EXTERNAL ||
  role === RoleType.DOCTOR_ATTENDANT;

/** External users (restricted access) */
export const isExternalUser = (role?: RoleType | null) =>
  role === RoleType.DOCTOR_EXTERNAL ||
  role === RoleType.DOCTOR_ATTENDANT;

/** Internal users (everyone except external) */
export const isInternalUser = (role?: RoleType | null) =>
  !!role && !isExternalUser(role);

/** Staff (non-doctor admins) */
export const isStaff = (role?: RoleType | null) =>
  role === RoleType.SUPER_ADMIN ||
  role === RoleType.ADMIN ||
  role === RoleType.HOSPITAL_ADMIN;

