"use client"

import { useEffect, useState } from "react"
import { Play, Square, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { workdayService, Workday } from "@/services/workdayService"
import { format } from "date-fns"
import { formatDuration } from "@/lib/timeUtils"
import { PauseSessionDialog } from "./PauseSessionDialog"
import { EndSessionDialog } from "./EndSessionDialog"
import { WorkdayDetailsDialog } from "./WorkdayDetailsDialog"

export function WorkdayStatus() {
    const [active, setActive] = useState(false)
    const [workday, setWorkday] = useState<Workday | null>(null)
    const [loading, setLoading] = useState(true)
    const [sessionElapsed, setSessionElapsed] = useState(0)
    const [dailyTotal, setDailyTotal] = useState(0)

    const fetchStatus = async () => {
        try {
            // 1. Get Active Status
            const status = await workdayService.getStatus()
            const isActive = !!status.workday && !status.workday.endTime;
            setActive(isActive)
            setWorkday(status.workday)

            // 2. Get Daily Total
            const todayWorkdays = await workdayService.getTodayWorkdays()
            let total = 0
            const now = new Date().getTime()

            todayWorkdays.forEach(wd => {
                const start = new Date(wd.startTime).getTime()
                const end = wd.endTime ? new Date(wd.endTime).getTime() : now
                total += Math.floor((end - start) / 1000)
            })
            setDailyTotal(total)

        } catch (error) {
            console.error("Failed to fetch workday status", error)
        } finally {
            setLoading(false)
        }
    }

    // Initial fetch
    useEffect(() => {
        fetchStatus()
    }, [])

    // Timer interval
    useEffect(() => {
        const interval = setInterval(() => {
            if (active && workday) {
                const start = new Date(workday.startTime).getTime()
                const now = new Date().getTime()
                const diff = Math.floor((now - start) / 1000)
                setSessionElapsed(diff >= 0 ? diff : 0)

                // Optimistic update for daily total
                setDailyTotal(prev => prev + 1)
            }
        }, 1000)
        return () => clearInterval(interval)
    }, [active, workday])

    const handleStart = async () => {
        try {
            setLoading(true)
            const newWorkday = await workdayService.startWorkday()
            setActive(true)
            setWorkday(newWorkday)
            fetchStatus() // Refresh to get correct daily total base
        } catch (error) {
            console.error("Failed to start workday", error)
        } finally {
            setLoading(false)
        }
    }

    if (loading && !workday) {
        return <Card className="w-full h-[150px] animate-pulse" />
    }

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Work Session</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <div className={`text-2xl font-bold mb-1 ${active ? "text-green-600" : "text-muted-foreground"}`}>
                            {active ? "Active" : "Inactive"}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {active && workday
                                ? `Started at ${format(new Date(workday.startTime), "HH:mm")}`
                                : "Start a session to track time"}
                        </p>
                    </div>
                    <div className="text-right">
                        <div className="flex items-center justify-end gap-1 mb-1">
                            <span className="text-xs text-muted-foreground uppercase tracking-wider">Daily Total</span>
                            <WorkdayDetailsDialog />
                        </div>
                        <div className="font-mono text-lg font-bold">
                            {formatDuration(dailyTotal)}
                        </div>
                    </div>
                </div>

                {active && workday && (
                    <div className="mb-6 p-3 bg-muted/50 rounded-md flex justify-between items-center">
                        <span className="text-sm font-medium">Current Session</span>
                        <span className="font-mono text-xl font-bold text-primary">
                            {formatDuration(sessionElapsed)}
                        </span>
                    </div>
                )}

                <div className="flex gap-2">
                    {!active ? (
                        <Button onClick={handleStart} className="w-full" variant="default">
                            <Play className="mr-2 h-4 w-4" /> Start Session
                        </Button>
                    ) : (
                        <>
                            <div className="w-1/2">
                                <PauseSessionDialog onPauseStarted={fetchStatus} />
                            </div>
                            <div className="w-1/2">
                                <EndSessionDialog onSessionEnded={fetchStatus} />
                            </div>
                        </>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
