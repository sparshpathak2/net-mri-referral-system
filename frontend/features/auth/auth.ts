import { axiosInstance } from "@/lib/axios";

export const loginApi = async (email: string, password: string) => {
  // const res = await axiosInstance.post("/user/auth/login", { email, password });
  const res = await axiosInstance.post("/auth/request-otp", {
    email,
    password,
  });
  return res.data;
};

/**
 * Step 1: Request OTP
 */
export const requestOtpApi = async (email: string) => {
  const res = await axiosInstance.post("/auth/request-otp", {
    email,
  });

  return res.data;
};

/**
 * Step 2: Verify OTP
 */
export const verifyOtpApi = async (params: { email: string; otp: string }) => {
  const res = await axiosInstance.post("/auth/verify-otp", {
    email: params.email,
    otp: params.otp,
  });

  return res.data;
};

export const signupApi = async (data: {
  email: string;
  password: string;
  name: string;
  dealerId?: string;
  roles?: string[];
}) => {
  const res = await axiosInstance.post("/user/auth/signup", data);
  return res.data;
};
