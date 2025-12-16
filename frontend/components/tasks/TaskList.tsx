"use client"

import { useEffect, useState, useMemo } from "react"
import { taskService, Task } from "@/services/taskService"
import { useTimerStore } from "@/store/timerStore"
import { toastService } from "@/lib/toastService"
import { DataTable } from "@/components/ui/data-table"
import { createTaskColumns } from "./task-columns"
import { EditTaskDialog } from "./EditTaskDialog"
import { DeleteTaskDialog } from "./DeleteTaskDialog"
import { ReactivateTaskDialog } from "./ReactivateTaskDialog"
import { Button } from "@/components/ui/button"

interface TaskListProps {
    refreshTrigger?: number
}

export function TaskList({ refreshTrigger }: TaskListProps) {
    const [tasks, setTasks] = useState<Task[]>([])
    const [loading, setLoading] = useState(true)
    const { activeTasks, addActiveTask, removeActiveTask, elapsedTimes } = useTimerStore()
    const [editingTask, setEditingTask] = useState<Task | null>(null)
    const [deletingTask, setDeletingTask] = useState<Task | null>(null)
    const [reactivatingTask, setReactivatingTask] = useState<Task | null>(null)
    const [showSystemTasks, setShowSystemTasks] = useState(false)

    const fetchTasks = async () => {
        setLoading(true)
        try {
            const data = await taskService.getRecentTasks()
            setTasks(data)
        } catch (error) {
            console.error("Failed to fetch tasks", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchTasks()
    }, [refreshTrigger])

    const filteredTasks = useMemo(() => {
        return tasks.filter(task => {
            if (showSystemTasks) return true
            return !task.project?.isSystem
        })
    }, [tasks, showSystemTasks])

    const handleStart = async (task: Task) => {
        try {
            const updatedTask = await taskService.startTask(task.id)
            addActiveTask(updatedTask)
            fetchTasks()
            toastService.success('Task started', `"${task.title}" is now running`)
        } catch (error: any) {
            console.error("Failed to start task", error)
            toastService.error('Failed to start task', error.response?.data?.message || 'Something went wrong')
        }
    }

    const handleStop = async (task: Task) => {
        try {
            const updatedTask = await taskService.stopTask(task.id)
            removeActiveTask(task.id)
            fetchTasks()
            toastService.info('Task stopped', `"${task.title}" has been paused`)
        } catch (error: any) {
            console.error("Failed to stop task", error)
            toastService.error('Failed to stop task', error.response?.data?.message || 'Something went wrong')
        }
    }

    const handleComplete = async (task: Task) => {
        try {
            await taskService.updateTask(task.id, { statusId: 3 }) // COMPLETED
            fetchTasks()
            toastService.success('Task completed', `"${task.title}" marked as completed`)
        } catch (error: any) {
            console.error("Failed to complete task", error)
            toastService.error('Failed to complete task', error.response?.data?.message || 'Something went wrong')
        }
    }

    const isTaskRunning = (taskId: string) => {
        return activeTasks.some(t => t.id === taskId)
    }

    const columns = useMemo(
        () => createTaskColumns(
            isTaskRunning,
            handleStart,
            handleStop,
            handleComplete,
            setEditingTask,
            setDeletingTask,
            setReactivatingTask,
            elapsedTimes
        ),
        [activeTasks, elapsedTimes]
    )

    if (loading && tasks.length === 0) {
        return <div className="text-center py-10">Loading tasks...</div>
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-end">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSystemTasks(!showSystemTasks)}
                    className={showSystemTasks ? "bg-yellow-50 border-yellow-200 text-yellow-700" : ""}
                >
                    {showSystemTasks ? "Hide System Tasks" : "Show System Tasks"}
                </Button>
            </div>

            <DataTable
                columns={columns}
                data={filteredTasks}
                searchPlaceholder="Search tasks..."
                searchColumn="title"
            />

            <EditTaskDialog
                task={editingTask}
                open={!!editingTask}
                onOpenChange={(open) => !open && setEditingTask(null)}
                onTaskUpdated={fetchTasks}
            />

            <DeleteTaskDialog
                task={deletingTask}
                open={!!deletingTask}
                onOpenChange={(open) => !open && setDeletingTask(null)}
                onTaskDeleted={fetchTasks}
            />

            <ReactivateTaskDialog
                task={reactivatingTask}
                open={!!reactivatingTask}
                onOpenChange={(open) => !open && setReactivatingTask(null)}
                onTaskReactivated={fetchTasks}
            />
        </div>
    )
}
