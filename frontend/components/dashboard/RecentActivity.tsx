"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { taskService, Task } from "@/services/taskService"
import { CheckCircle2, Clock } from "lucide-react"

export function RecentActivity() {
    const [tasks, setTasks] = useState<Task[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const recentTasks = await taskService.getRecentTasks()
                // Take top 3 recent tasks (assuming backend sorts by desc)
                setTasks(recentTasks.slice(0, 3))
            } catch (error) {
                console.error("Failed to fetch recent tasks", error)
            } finally {
                setLoading(false)
            }
        }
        fetchTasks()
    }, [])

    if (loading) {
        return <Card className="w-full h-[300px] animate-pulse" />
    }

    return (
        <Card className="col-span-3">
            <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-8">
                    {tasks.length > 0 ? (
                        tasks.map((task) => (
                            <div key={task.id} className="flex items-center">
                                <CheckCircle2 className="mr-4 h-4 w-4 text-primary" />
                                <div className="ml-4 space-y-1">
                                    <p className="text-sm font-medium leading-none">{task.title}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {task.projectId || "No Project"}
                                    </p>
                                </div>
                                <div className="ml-auto font-medium flex items-center text-muted-foreground text-sm">
                                    <Clock className="mr-1 h-3 w-3" />
                                    {Math.floor(task.duration / 60)}m
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-muted-foreground text-center py-8">
                            No recent activity found.
                        </p>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
