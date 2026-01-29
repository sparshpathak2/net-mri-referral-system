// export const isSuperAdmin = (role) =>
//     ["SUPER_ADMIN", "ADMIN"].includes(role);

export const isSuperAdmin = (role) =>
    role === "SUPER_ADMIN";

export const isAdmin = (role) =>
    role === "ADMIN";

export const isDoctorInternal = (role) =>
    role === "DOCTOR_INTERNAL";

export const isDoctorExternal = (role) =>
    role === "DOCTOR_EXTERNAL";

export const isDoctorAttendant = (role) =>
    role === "DOCTOR_ATTENDANT";

export const isHospitalAdmin = (role) =>
    role === "HOSPITAL_ADMIN";