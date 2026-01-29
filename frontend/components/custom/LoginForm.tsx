"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "@/components/ui/input-otp";
import { useState } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

type LoginStep = "EMAIL" | "OTP";

export function LoginForm({
    className,
    ...props
}: React.ComponentProps<"div">) {
    const { requestOtp, verifyOtp, loading } = useAuth();
    const router = useRouter();

    const [step, setStep] = useState<LoginStep>("EMAIL");
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (step === "EMAIL") {
                await requestOtp(email);
                toast.success("OTP sent to your email");
                setStep("OTP");
                return;
            }

            if (step === "OTP") {
                if (otp.length !== 6) {
                    toast.error("Please enter a valid 6-digit OTP");
                    return;
                }

                await verifyOtp({ email, otp });
                toast.success("Login successful");
                router.push("/mri-requests");
            }
        } catch (err: any) {
            const msg =
                err?.response?.data?.message || err.message || "Something went wrong!";
            toast.error(msg);
        }
    };

    const handleChangeEmail = () => {
        setOtp("");
        setStep("EMAIL");
    };

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <Card>
                <CardHeader className="text-center">
                    <CardTitle className="text-xl">
                        {step === "EMAIL" ? "Welcome back" : "Verify OTP"}
                    </CardTitle>
                    <CardDescription>
                        {step === "EMAIL"
                            ? "Enter your email to receive a login OTP"
                            : `Enter the 6-digit OTP sent to ${email}`}
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleSubmit}>
                        <div className="grid gap-6">
                            {/* EMAIL */}
                            <div className="grid gap-3">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="m@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    disabled={step === "OTP"}
                                />
                            </div>

                            {/* OTP */}
                            {step === "OTP" && (
                                <div className="grid gap-3">
                                    <Label>Enter OTP</Label>
                                    <InputOTP
                                        maxLength={6}
                                        value={otp}
                                        onChange={setOtp}
                                        autoFocus
                                    >
                                        <InputOTPGroup>
                                            <InputOTPSlot index={0} />
                                            <InputOTPSlot index={1} />
                                            <InputOTPSlot index={2} />
                                            <InputOTPSlot index={3} />
                                            <InputOTPSlot index={4} />
                                            <InputOTPSlot index={5} />
                                        </InputOTPGroup>
                                    </InputOTP>

                                    <button
                                        type="button"
                                        onClick={handleChangeEmail}
                                        className="text-sm text-muted-foreground underline-offset-4 hover:underline self-start"
                                    >
                                        Change email
                                    </button>
                                </div>
                            )}

                            {/* SUBMIT */}
                            <Button type="submit" disabled={loading} className="w-full">
                                {loading
                                    ? "Processing..."
                                    : step === "EMAIL"
                                        ? "Send OTP"
                                        : "Verify OTP"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
