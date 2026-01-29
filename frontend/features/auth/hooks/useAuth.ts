// features/auth/hooks/useAuth.ts
import { useState } from "react";
import { requestOtpApi, verifyOtpApi, signupApi } from "@/features/auth/auth";

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * STEP 1: Request OTP
   */
  const requestOtp = async (email: string) => {
    setLoading(true);
    setError(null);

    try {
      const data = await requestOtpApi(email);
      return data;
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to send OTP");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * STEP 2: Verify OTP
   */
  const verifyOtp = async (payload: { email: string; otp: string }) => {
    setLoading(true);
    setError(null);

    try {
      const data = await verifyOtpApi(payload);
      return data;
    } catch (err: any) {
      setError(err.response?.data?.message || "OTP verification failed");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Signup (kept intact)
   */
  const signup = async (payload: {
    email: string;
    password: string;
    name: string;
    dealerId?: string;
    roles?: string[];
  }) => {
    setLoading(true);
    setError(null);

    try {
      const data = await signupApi(payload);
      return data;
    } catch (err: any) {
      setError(err.response?.data?.message || "Signup failed");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    requestOtp,
    verifyOtp,
    signup,
    loading,
    error,
  };
};
