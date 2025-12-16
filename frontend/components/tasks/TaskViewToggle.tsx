"use client"

import { useState } from "react"
import { LayoutGrid, Table as TableIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type ViewMode = "table" | "kanban"

interface TaskViewToggleProps {
    view: ViewMode
    onViewChange: (view: ViewMode) => void
}

export function TaskViewToggle({ view, onViewChange }: TaskViewToggleProps) {
    return (
        <div className="inline-flex items-center rounded-lg border p-1 gap-1">
            <Button
                variant={view === "table" ? "default" : "ghost"}
                size="sm"
                onClick={() => onViewChange("table")}
                className={cn(
                    "gap-2",
                    view === "table" && "shadow-sm"
                )}
            >
                <TableIcon className="h-4 w-4" />
                Table
            </Button>
            <Button
                variant={view === "kanban" ? "default" : "ghost"}
                size="sm"
                onClick={() => onViewChange("kanban")}
                className={cn(
                    "gap-2",
                    view === "kanban" && "shadow-sm"
                )}
            >
                <LayoutGrid className="h-4 w-4" />
                Kanban
            </Button>
        </div>
    )
}
