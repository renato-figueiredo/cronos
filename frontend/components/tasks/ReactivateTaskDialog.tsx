"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { taskService, Task } from "@/services/taskService"

interface ReactivateTaskDialogProps {
    task: Task | null
    open: boolean
    onOpenChange: (open: boolean) => void
    onTaskReactivated: () => void
}

export function ReactivateTaskDialog({ task, open, onOpenChange, onTaskReactivated }: ReactivateTaskDialogProps) {
    const [isLoading, setIsLoading] = useState(false)

    async function handleReactivate() {
        if (!task) return
        setIsLoading(true)
        try {
            await taskService.updateTask(task.id, { status: 'PENDING' })
            onOpenChange(false)
            onTaskReactivated()
        } catch (error) {
            console.error("Failed to reactivate task", error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Reactivate Task</DialogTitle>
                    <DialogDescription>
                        Are you sure you want to reactivate the task "{task?.title}"? It will be moved back to pending status.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button onClick={handleReactivate} disabled={isLoading}>
                        {isLoading ? "Reactivating..." : "Reactivate"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
