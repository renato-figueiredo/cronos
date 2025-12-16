"use client"

import { useEffect, useState } from "react"
import { format } from "date-fns"
import { Calendar, Clock, Info } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { workdayService, Workday } from "@/services/workdayService"
import { formatDuration } from "@/lib/timeUtils"

export function WorkdayDetailsDialog() {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(true)
    const [workdays, setWorkdays] = useState<Workday[]>([])
    const [dailyTotal, setDailyTotal] = useState(0)

    const fetchDetails = async () => {
        setLoading(true)
        try {
            const data = await workdayService.getTodayWorkdays()
            setWorkdays(data)

            let total = 0
            const now = new Date().getTime()
            data.forEach(wd => {
                const start = new Date(wd.startTime).getTime()
                const end = wd.endTime ? new Date(wd.endTime).getTime() : (wd.active ? now : start)
                // Only count duration if it has ended or is active (handled by live timer elsewhere, but here static)
                // For active sessions, we calculate up to 'now'
                if (wd.endTime || wd.active) {
                    total += Math.floor((end - start) / 1000)
                }
            })
            setDailyTotal(total)
        } catch (error) {
            console.error("Failed to fetch workday details", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (open) {
            // Delay fetch slightly to allow dialog animation to start smoothly
            const timer = setTimeout(() => {
                fetchDetails()
            }, 150)
            return () => clearTimeout(timer)
        } else {
            // Reset state when closed
            setWorkdays([])
            setLoading(true)
        }
    }, [open])

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6">
                    <Info className="h-4 w-4" />
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Today's Sessions</DialogTitle>
                    <DialogDescription>
                        A detailed view of your work sessions for today.
                    </DialogDescription>
                </DialogHeader>

                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Start</TableHead>
                                <TableHead>End</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Duration</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">
                                        Loading...
                                    </TableCell>
                                </TableRow>
                            ) : workdays.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">
                                        No sessions found for today.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                workdays.map((wd) => {
                                    const start = new Date(wd.startTime)
                                    const end = wd.endTime ? new Date(wd.endTime) : null
                                    const now = new Date()
                                    const duration = Math.floor(((end?.getTime() || now.getTime()) - start.getTime()) / 1000)

                                    return (
                                        <TableRow key={wd.id}>
                                            <TableCell>{format(start, "HH:mm:ss")}</TableCell>
                                            <TableCell>{end ? format(end, "HH:mm:ss") : "-"}</TableCell>
                                            <TableCell>
                                                <Badge variant={wd.active ? "default" : "secondary"}>
                                                    {wd.active ? "Active" : "Completed"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right font-mono">
                                                {formatDuration(duration)}
                                            </TableCell>
                                        </TableRow>
                                    )
                                })
                            )}
                        </TableBody>
                    </Table>
                </div>

                <div className="flex justify-end items-center gap-2 mt-4">
                    <span className="text-sm font-medium text-muted-foreground">Total Today:</span>
                    <span className="text-lg font-bold font-mono">{formatDuration(dailyTotal)}</span>
                </div>
            </DialogContent>
        </Dialog>
    )
}
