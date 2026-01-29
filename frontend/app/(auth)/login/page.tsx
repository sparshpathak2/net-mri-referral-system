"use client"

import { GalleryVerticalEnd } from "lucide-react"

import { LoginForm } from "@/components/custom/LoginForm2"
import { useContext, useEffect } from "react"
import { SessionContext } from "@/components/custom/SessionProvider"
import { useRouter } from "next/navigation"

export default function LoginPage() {
    const { user, loading } = useContext(SessionContext)
    const router = useRouter()

    useEffect(() => {
        if (!loading && user) {
            router.replace("/mri-requests") // redirect logged-in users
        }
    }, [user, loading, router])

    if (loading) {
        return null // or a spinner if you want
    }
    return (
        <div className="grid min-h-svh lg:grid-cols-2">
            <div className="flex flex-col gap-4 p-6 md:p-10">
                <div className="flex justify-center gap-2 md:justify-start">
                    {/* <a href="#" className="flex items-center gap-2 font-medium">
                        <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
                            <GalleryVerticalEnd className="size-4" />
                        </div>
                        Acme Inc.
                    </a> */}
                    <img
                        src="/NAVODAYA-H.svg"
                        alt="NMCH Logo"
                        className="h-24 rounded-lg block md:hidden mt-16"
                    />
                </div>
                <div className="flex flex-col flex-1 items-center justify-center">
                    <div className="w-full max-w-xs">
                        <LoginForm />
                    </div>
                </div>
            </div>
            <div className="bg-muted relative hidden lg:block">
                <img
                    src="/nmch-mri-referral-login-bg.jpg"
                    alt="Image"
                    className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
                />
            </div>
        </div>
    )
}
