"use client"

import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, MoreHorizontal, Play, Square, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Task } from "@/services/taskService"
import { formatDuration } from "@/lib/timeUtils"
import { getStatusVariant } from "@/lib/statusUtils"
import { format } from "date-fns"

export const createTaskColumns = (
    isTaskRunning: (taskId: string) => boolean,
    handleStart: (task: Task) => void,
    handleStop: (task: Task) => void,
    handleComplete: (task: Task) => void,
    setEditingTask: (task: Task) => void,
    setDeletingTask: (task: Task) => void,
    setReactivatingTask: (task: Task) => void,
    elapsedTimes: Record<string, number>
): ColumnDef<Task>[] => [
        {
            accessorKey: "title",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Title
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                )
            },
            cell: ({ row }) => <div className="font-medium">{row.getValue("title")}</div>,
        },
        {
            accessorKey: "project",
            header: "Project",
            cell: ({ row }) => {
                const project = row.original.project
                return <div>{project?.name || "-"}</div>
            },
        },
        {
            accessorKey: "status",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Status
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                )
            },
            cell: ({ row }) => {
                const task = row.original
                const isRunning = isTaskRunning(task.id)
                return (
                    <div className="flex items-center gap-2">
                        <Badge variant={getStatusVariant(task.statusId, isRunning)}>
                            {isRunning ? 'In Progress' : (task.status?.description || 'Unknown')}
                        </Badge>
                    </div>
                )
            },
        },
        {
            accessorKey: "duration",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Duration
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                )
            },
            cell: ({ row }) => {
                const task = row.original
                const isRunning = isTaskRunning(task.id)
                const displayDuration = isRunning
                    ? (elapsedTimes[task.id] || task.duration)
                    : task.duration
                return <div className="font-mono">{formatDuration(displayDuration)}</div>
            },
        },
        {
            accessorKey: "createdAt",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Created
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                )
            },
            cell: ({ row }) => {
                const date = new Date(row.getValue("createdAt"))
                return <div className="text-sm text-muted-foreground">{format(date, "MMM d, yyyy")}</div>
            },
        },
        {
            id: "actions",
            cell: ({ row }) => {
                const task = row.original
                const isRunning = isTaskRunning(task.id)

                return (
                    <div className="flex items-center justify-end gap-2">
                        {isRunning ? (
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleStop(task)}
                            >
                                <Square className="h-4 w-4" />
                            </Button>
                        ) : (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleStart(task)}
                                disabled={task.statusId === 3} // COMPLETED
                                title={task.statusId === 3 ? "Cannot start completed task" : "Start task"}
                            >
                                <Play className="h-4 w-4" />
                            </Button>
                        )}

                        {task.statusId !== 3 && !isRunning && ( // Not COMPLETED
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleComplete(task)}
                                className="border-green-500 text-green-600 hover:bg-green-50"
                                title="Mark as completed"
                            >
                                <CheckCircle className="h-4 w-4" />
                            </Button>
                        )}

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setEditingTask(task)}>
                                    Edit
                                </DropdownMenuItem>
                                {task.statusId === 3 && ( // COMPLETED
                                    <DropdownMenuItem onClick={() => setReactivatingTask(task)}>
                                        Reactivate
                                    </DropdownMenuItem>
                                )}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onClick={() => setDeletingTask(task)}
                                    className="text-destructive focus:text-destructive"
                                    disabled={task.statusId === 3} // COMPLETED
                                >
                                    Delete
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                )
            },
        },
    ]
