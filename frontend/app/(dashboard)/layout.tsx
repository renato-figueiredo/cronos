"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/store/authStore"
import { useTimerStore } from "@/store/timerStore"
import { Sidebar } from "@/components/layout/Sidebar"
import { Header } from "@/components/layout/Header"

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const { isAuthenticated, checkAuth } = useAuthStore()
    const { initializeSocket } = useTimerStore()
    const router = useRouter()
    const [isChecking, setIsChecking] = useState(true)

    useEffect(() => {
        const init = async () => {
            await checkAuth()
            setIsChecking(false)
        }
        init()
    }, [checkAuth])

    useEffect(() => {
        if (!isChecking && isAuthenticated) {
            initializeSocket()
        }
    }, [isChecking, isAuthenticated, initializeSocket])

    useEffect(() => {
        if (!isChecking && !isAuthenticated) {
            router.push("/login")
        }
    }, [isChecking, isAuthenticated, router])

    if (isChecking) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
            </div>
        )
    }

    if (!isAuthenticated) {
        return null
    }

    return (
        <div className="h-full relative">
            <div className="hidden h-full md:flex md:w-72 md:flex-col md:fixed md:inset-y-0 z-[80] bg-gray-900">
                <Sidebar />
            </div>
            <main className="md:pl-72">
                <Header />
                <div className="p-8">
                    {children}
                </div>
            </main>
        </div>
    )
}
