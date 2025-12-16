"use client"

import { useEffect, useState } from "react"
import { taskService, Task } from "@/services/taskService"
import { useTimerStore } from "@/store/timerStore"
import { toastService } from "@/lib/toastService"
import { KanbanBoard } from "./KanbanBoard"

interface KanbanViewProps {
    refreshTrigger?: number
}

export function KanbanView({ refreshTrigger }: KanbanViewProps) {
    const [tasks, setTasks] = useState<Task[]>([])
    const [loading, setLoading] = useState(true)
    const { activeTasks, addActiveTask, removeActiveTask, elapsedTimes } = useTimerStore()

    const fetchTasks = async () => {
        setLoading(true)
        try {
            const data = await taskService.getRecentTasks()
            // Filter out system tasks (pauses)
            const filteredTasks = data.filter(task => !task.project?.isSystem)
            setTasks(filteredTasks)
        } catch (error) {
            console.error("Failed to fetch tasks", error)
            toastService.error("Failed to load tasks", "Please try again")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchTasks()
    }, [refreshTrigger])

    const handleStart = async (task: Task) => {
        try {
            const updatedTask = await taskService.startTask(task.id)
            addActiveTask(updatedTask)
            fetchTasks()
            toastService.success("Task started", `"${task.title}" is now running`)
        } catch (error: any) {
            console.error("Failed to start task", error)
            toastService.error("Failed to start task", error.response?.data?.message || "Something went wrong")
        }
    }

    const handleStop = async (task: Task) => {
        try {
            const updatedTask = await taskService.stopTask(task.id)
            removeActiveTask(task.id)
            fetchTasks()
            toastService.info("Task stopped", `"${task.title}" has been paused`)
        } catch (error: any) {
            console.error("Failed to stop task", error)
            toastService.error("Failed to stop task", error.response?.data?.message || "Something went wrong")
        }
    }

    const isTaskRunning = (taskId: string) => {
        return activeTasks.some(t => t.id === taskId)
    }

    if (loading) {
        return <div className="text-center py-10">Loading tasks...</div>
    }

    return (
        <KanbanBoard
            tasks={tasks}
            onTasksChange={fetchTasks}
            isTaskRunning={isTaskRunning}
            handleStart={handleStart}
            handleStop={handleStop}
            elapsedTimes={elapsedTimes}
        />
    )
}
