"use client"

import { useEffect, useState } from "react"
import { Play, Square, Timer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { taskService, Task } from "@/services/taskService"
import { useTimerStore } from "@/store/timerStore"
import { useAuthStore } from "@/store/authStore"
import { formatDuration } from "@/lib/timeUtils"
import Link from "next/link"

import { isSystemTask } from "@/lib/taskUtils"

export function ActiveTask() {
    const { activeTasks, elapsedTimes, syncActiveTasks, removeActiveTask, incrementAllTimers } = useTimerStore()
    const { user } = useAuthStore()
    const [loading, setLoading] = useState(true)

    // Fetch active tasks on mount
    useEffect(() => {
        const fetchActiveTasks = async () => {
            try {
                // We need an endpoint for multiple active tasks or filter locally?
                // The current getActiveTask returns a single task. 
                // We should probably update the backend to return all active tasks or just use the list endpoint with isRunning=true
                // For now, let's assume getActiveTask might return one, but we ideally want all.
                // Let's use getAllTasks with status filter or just fetch all and filter client side if needed, 
                // but better: update service to get all active.
                // Actually, for now, let's try to fetch all tasks that are running.
                const tasks = await taskService.getTasks({ status: 'pending' }) // Pending tasks might be running
                const running = tasks.filter(t => t.isRunning)
                syncActiveTasks(running)
            } catch (error) {
                console.error("Failed to fetch active tasks", error)
            } finally {
                setLoading(false)
            }
        }
        fetchActiveTasks()
    }, [syncActiveTasks])

    // Timer interval handled globally by ClientTimerManager
    // useEffect(() => {
    //     const interval = setInterval(() => {
    //         incrementAllTimers()
    //     }, 1000)
    //     return () => clearInterval(interval)
    // }, [incrementAllTimers])

    const handleStop = async (taskId: string) => {
        try {
            await taskService.stopTask(taskId)
            removeActiveTask(taskId)
        } catch (error) {
            console.error("Failed to stop task", error)
        }
    }

    if (loading) {
        return <Card className="w-full h-[150px] animate-pulse" />
    }

    return (
        <Card className="col-span-2">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Tasks</CardTitle>
                <Timer className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                {activeTasks.length > 0 ? (
                    <div className="flex flex-col space-y-4">
                        {activeTasks.map(task => {
                            const isSystem = isSystemTask(task)
                            return (
                                <div key={task.id} className={`flex justify-between items-center border-b pb-2 last:border-0 last:pb-0 ${isSystem ? "bg-yellow-50/50 p-2 rounded-md border-yellow-200" : ""}`}>
                                    <div>
                                        <h3 className="text-lg font-bold">{task.title}</h3>
                                        <p className="text-sm text-muted-foreground">{task.project?.name || "No Project"}</p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className={`text-2xl font-mono font-bold ${isSystem ? "text-yellow-600" : "text-primary"}`}>
                                            {formatDuration(elapsedTimes[task.id] || 0)}
                                        </div>
                                        <Button onClick={() => handleStop(task.id)} variant={isSystem ? "outline" : "destructive"} size="sm" className={isSystem ? "border-yellow-500 text-yellow-600 hover:bg-yellow-100" : ""}>
                                            <Square className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-[100px] text-muted-foreground">
                        <p>No tasks running currently</p>
                        <Link href="/tasks">
                            <Button variant="link" className="mt-2">
                                Select a task to start
                            </Button>
                        </Link>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
