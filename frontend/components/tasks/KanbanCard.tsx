"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Play, Square, Clock } from "lucide-react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Task } from "@/services/taskService"
import { formatDuration } from "@/lib/timeUtils"

interface KanbanCardProps {
    task: Task
    isRunning: boolean
    onStart: (task: Task) => void
    onStop: (task: Task) => void
    elapsedTime: number
    isDragging?: boolean
}

export function KanbanCard({
    task,
    isRunning,
    onStart,
    onStop,
    elapsedTime,
    isDragging = false,
}: KanbanCardProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id: task.id })

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    }

    return (
        <Card
            ref={setNodeRef}
            style={style}
            className="cursor-move hover:shadow-md transition-shadow"
            {...attributes}
            {...listeners}
        >
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-sm leading-tight flex-1">
                        {task.title}
                    </h4>
                    {isRunning && (
                        <Badge variant="running" className="shrink-0">
                            <Clock className="w-3 h-3 mr-1" />
                            Running
                        </Badge>
                    )}
                </div>
                {task.project && (
                    <p className="text-xs text-muted-foreground">{task.project.name}</p>
                )}
            </CardHeader>

            <CardContent className="pb-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-mono">
                            {formatDuration(elapsedTime)}
                        </span>
                    </div>

                    {task.status !== "COMPLETED" && (
                        <div onClick={(e) => e.stopPropagation()}>
                            {isRunning ? (
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => onStop(task)}
                                >
                                    <Square className="h-3 w-3" />
                                </Button>
                            ) : (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => onStart(task)}
                                >
                                    <Play className="h-3 w-3" />
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
