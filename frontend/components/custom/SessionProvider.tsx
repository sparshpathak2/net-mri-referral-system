"use client"

import React, { useEffect, useState, createContext, ReactNode } from "react"
import { useRouter, usePathname } from "next/navigation"
import { Loader2 } from "lucide-react"
import { axiosInstance } from "@/lib/axios"

interface SessionContextType {
    user: any | null
    loading: boolean
    refreshSession: () => Promise<void>
}

export const SessionContext = createContext<SessionContextType>({
    user: null,
    loading: true,
    refreshSession: async () => { },
})

export function SessionProvider({ children }: { children: ReactNode }) {
    const router = useRouter()
    const pathname = usePathname()
    const [user, setUser] = useState<any | null>(null)
    const [loading, setLoading] = useState(true)

    const fetchSession = async () => {
        try {
            // const res = await axiosInstance.post("/mri-service/auth/verify-session", { withCredentials: true })
            const res = await axiosInstance.post(
                "/auth/verify-session",
                // {}, // ✅ empty body
                // { withCredentials: true } // ✅ config
            );

            setUser(res.data.user)

            // console.log("res.data at fetchSession:", res?.data)

            // ✅ IF SESSION VALID & CURRENT PATH IS "/" → redirect to /leads
            if (pathname === "/") {
                router.replace("/mri-requests")
            }
        } catch (err) {
            setUser(null)
            if (pathname !== "/login") {
                router.replace("/login")
            }
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchSession()
        // console.log('user at session provider when verify session:', user)
    }, [pathname]) // check on route changes

    if (loading) {
        return (
            <div className="flex w-full justify-center mt-[10%]">
                <Loader2 className="animate-spin" size={24} />
            </div>
        )
    }

    return (
        <SessionContext.Provider value={{ user, loading, refreshSession: fetchSession }}>
            {children}
        </SessionContext.Provider>
    )
}
