"use client"

import { useAuthStore } from "@/store/authStore"
import { WorkdayStatus } from "@/components/dashboard/WorkdayStatus"
import { ActiveTask } from "@/components/dashboard/ActiveTask"
import { RecentActivity } from "@/components/dashboard/RecentActivity"

export default function DashboardPage() {
    const { user } = useAuthStore()

    return (
        <div className="flex-1 space-y-4">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="col-span-2">
                    <h3 className="text-lg font-medium mb-4">Welcome back, {user?.name}</h3>
                </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <WorkdayStatus />
                <ActiveTask />
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <RecentActivity />
            </div>
        </div>
    )
}
