"use client"

import { useState } from "react"
import { TaskList } from "@/components/tasks/TaskList"
import { CreateTaskDialog } from "@/components/tasks/CreateTaskDialog"
import { RetroactiveTaskDialog } from "@/components/tasks/RetroactiveTaskDialog"
import { KanbanView } from "@/components/tasks/KanbanView"
import { TaskViewToggle } from "@/components/tasks/TaskViewToggle"

type ViewMode = "table" | "kanban"

export default function TasksPage() {
    const [refreshTrigger, setRefreshTrigger] = useState(0)
    const [view, setView] = useState<ViewMode>("table")

    const handleTaskCreated = () => {
        setRefreshTrigger((prev) => prev + 1)
    }

    return (
        <div className="flex-1 space-y-4">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Tasks</h2>
                <div className="flex items-center space-x-2">
                    <TaskViewToggle view={view} onViewChange={setView} />
                    <RetroactiveTaskDialog onTaskCreated={handleTaskCreated} />
                    <CreateTaskDialog onTaskCreated={handleTaskCreated} />
                </div>
            </div>
            <div className="space-y-4">
                {view === "table" ? (
                    <TaskList refreshTrigger={refreshTrigger} />
                ) : (
                    <KanbanView refreshTrigger={refreshTrigger} />
                )}
            </div>
        </div>
    )
}
