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
    DialogTrigger,
} from "@/components/ui/dialog"
import { Square } from "lucide-react"
import { taskService } from "@/services/taskService"
import { workdayService } from "@/services/workdayService"
import { useTimerStore } from "@/store/timerStore"

interface EndSessionDialogProps {
    onSessionEnded?: () => void
}

export function EndSessionDialog({ onSessionEnded }: EndSessionDialogProps) {
    const [open, setOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const { activeTasks, removeActiveTask } = useTimerStore()

    async function handleEndSession() {
        setIsLoading(true)
        try {
            // 1. Stop all active tasks
            await Promise.all(activeTasks.map(async (task) => {
                try {
                    await taskService.stopTask(task.id)
                    removeActiveTask(task.id)
                } catch (e) {
                    console.error(`Failed to stop task ${task.id}`, e)
                }
            }))

            // 2. End Workday
            await workdayService.endWorkday()

            setOpen(false)
            if (onSessionEnded) {
                onSessionEnded()
            }
        } catch (error) {
            console.error("Failed to end session", error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="destructive" className="w-full">
                    <Square className="mr-2 h-4 w-4" /> End Session
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>End Work Session</DialogTitle>
                    <DialogDescription>
                        Are you sure you want to end your current work session? All active tasks will be stopped automatically.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button variant="destructive" onClick={handleEndSession} disabled={isLoading}>
                        {isLoading ? "Ending..." : "End Session"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
