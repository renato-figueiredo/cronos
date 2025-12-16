"use client"

import { useState } from "react"
import {
    DndContext,
    DragEndEvent,
    DragOverlay,
    DragStartEvent,
    PointerSensor,
    useSensor,
    useSensors,
} from "@dnd-kit/core"
import { Task, taskService } from "@/services/taskService"
import { toastService } from "@/lib/toastService"
import { KanbanColumn } from "./KanbanColumn"
import { KanbanCard } from "./KanbanCard"

interface KanbanBoardProps {
    tasks: Task[]
    onTasksChange: () => void
    isTaskRunning: (taskId: string) => boolean
    handleStart: (task: Task) => void
    handleStop: (task: Task) => void
    elapsedTimes: Record<string, number>
}

export function KanbanBoard({
    tasks,
    onTasksChange,
    isTaskRunning,
    handleStart,
    handleStop,
    elapsedTimes,
}: KanbanBoardProps) {
    const [activeTask, setActiveTask] = useState<Task | null>(null)

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        })
    )

    // Group tasks by statusId: 1=PENDING, 2=IN_PROGRESS, 3=COMPLETED
    const columns = [
        {
            id: 'PENDING',
            title: '📋 Pending',
            tasks: tasks.filter((task) => task.statusId === 1),
        },
        {
            id: 'IN_PROGRESS',
            title: '🔄 In Progress',
            tasks: tasks.filter((task) => task.statusId === 2),
        },
        {
            id: 'COMPLETED',
            title: '✅ Completed',
            tasks: tasks.filter((task) => task.statusId === 3),
        },
    ]

    const handleDragStart = (event: DragStartEvent) => {
        const task = tasks.find((t) => t.id === event.active.id)
        setActiveTask(task || null)
    }

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event
        setActiveTask(null)

        if (!over) return

        const taskId = active.id as string
        const newStatus = over.id as string

        const task = tasks.find((t) => t.id === taskId)
        if (!task || task.statusId === parseInt(newStatus)) return

        // Map status codes to IDs: PENDING=1, IN_PROGRESS=2, COMPLETED=3
        const statusMap: Record<string, number> = {
            'PENDING': 1,
            'IN_PROGRESS': 2,
            'COMPLETED': 3,
        }

        const newStatusId = statusMap[newStatus]
        if (!newStatusId) return

        try {
            await taskService.updateTask(taskId, { statusId: newStatusId })
            onTasksChange()
            toastService.success("Task moved", `"${task.title}" moved to ${newStatus}`)
        } catch (error: any) {
            console.error("Failed to update task status", error)
            toastService.error("Failed to move task", error.response?.data?.message || "Something went wrong")
        }
    }

    return (
        <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {columns.map((column) => (
                    <KanbanColumn
                        key={column.id}
                        id={column.id}
                        title={column.title}
                        tasks={column.tasks}
                        isTaskRunning={isTaskRunning}
                        handleStart={handleStart}
                        handleStop={handleStop}
                        elapsedTimes={elapsedTimes}
                    />
                ))}
            </div>

            <DragOverlay>
                {activeTask ? (
                    <KanbanCard
                        task={activeTask}
                        isRunning={isTaskRunning(activeTask.id)}
                        onStart={handleStart}
                        onStop={handleStop}
                        elapsedTime={elapsedTimes[activeTask.id] || activeTask.duration}
                        isDragging
                    />
                ) : null}
            </DragOverlay>
        </DndContext>
    )
}
