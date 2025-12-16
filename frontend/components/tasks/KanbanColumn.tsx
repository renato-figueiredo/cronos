"use client"

import { useDroppable } from "@dnd-kit/core"
import {
    SortableContext,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { Task } from "@/services/taskService"
import { KanbanCard } from "./KanbanCard"

interface KanbanColumnProps {
    id: string
    title: string
    tasks: Task[]
    isTaskRunning: (taskId: string) => boolean
    handleStart: (task: Task) => void
    handleStop: (task: Task) => void
    elapsedTimes: Record<string, number>
}

export function KanbanColumn({
    id,
    title,
    tasks,
    isTaskRunning,
    handleStart,
    handleStop,
    elapsedTimes,
}: KanbanColumnProps) {
    const { setNodeRef } = useDroppable({ id })

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-3 py-2 bg-muted rounded-lg">
                <h3 className="font-semibold">{title}</h3>
                <span className="text-sm text-muted-foreground">
                    {tasks.length}
                </span>
            </div>

            <div
                ref={setNodeRef}
                className="flex flex-col gap-2 min-h-[400px] p-2 bg-muted/20 rounded-lg border-2 border-dashed border-muted"
            >
                <SortableContext
                    items={tasks.map((t) => t.id)}
                    strategy={verticalListSortingStrategy}
                >
                    {tasks.map((task) => (
                        <KanbanCard
                            key={task.id}
                            task={task}
                            isRunning={isTaskRunning(task.id)}
                            onStart={handleStart}
                            onStop={handleStop}
                            elapsedTime={elapsedTimes[task.id] || task.duration}
                        />
                    ))}
                </SortableContext>

                {tasks.length === 0 && (
                    <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                        No tasks
                    </div>
                )}
            </div>
        </div>
    )
}
