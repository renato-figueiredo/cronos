"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Coffee, Utensils, User, Pause } from "lucide-react"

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
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { taskService } from "@/services/taskService"
import { useTimerStore } from "@/store/timerStore"
import { projectService } from "@/services/projectService"
import { toastService } from "@/lib/toastService"

const formSchema = z.object({
    type: z.enum(["LUNCH", "BREAK", "PERSONAL", "OTHER"]),
    customName: z.string().min(2, {
        message: "Name must be at least 2 characters.",
    }),
    duration: z.string().optional(), // Optional duration in minutes
})

interface PauseSessionDialogProps {
    onPauseStarted?: () => void
}

export function PauseSessionDialog({ onPauseStarted }: PauseSessionDialogProps) {
    const [open, setOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const { activeTasks, removeActiveTask, addActiveTask } = useTimerStore()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            type: "LUNCH",
            customName: "Lunch Break",
            duration: "",
        },
    })

    // Update custom name when type changes
    const handleTypeChange = (value: string) => {
        form.setValue("type", value as any)
        let name = "Lunch Break"
        switch (value) {
            case "BREAK": name = "Short Break"; break;
            case "PERSONAL": name = "Personal Errand"; break;
            case "OTHER": name = "Pause"; break;
        }
        form.setValue("customName", name)
    }

    async function onSubmit(values: z.infer<typeof formSchema>) {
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

            // 2. Get Internal Project
            const internalProject = await projectService.getInternalProject()

            // 3. Create/Start the fixed task (Pause)
            const taskData = {
                title: values.customName,
                description: `Pause type: ${values.type}. Duration: ${values.duration || 'N/A'}`,
                projectId: internalProject.id,
            }

            const newTask = await taskService.createTask(taskData)
            const startedTask = await taskService.startTask(newTask.id)

            // Manually update store to ensure UI reflects change immediately
            addActiveTask(startedTask)

            setOpen(false)
            if (onPauseStarted) {
                onPauseStarted()
            }
            toastService.info('Pause started', `"${values.customName}" session started`)
        } catch (error: any) {
            console.error("Failed to start pause", error)
            toastService.error('Failed to start pause', error.response?.data?.message || 'Something went wrong')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="w-full border-yellow-500 text-yellow-600 hover:bg-yellow-50">
                    <Pause className="mr-2 h-4 w-4" /> Pause Session
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Pause Work Session</DialogTitle>
                    <DialogDescription>
                        Select a reason for your pause. Active tasks will be stopped automatically.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="type"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Pause Type</FormLabel>
                                    <Select onValueChange={handleTypeChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a type" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent className="z-[200]">
                                            <SelectItem value="LUNCH">
                                                <div className="flex items-center"><Utensils className="mr-2 h-4 w-4" /> Lunch</div>
                                            </SelectItem>
                                            <SelectItem value="BREAK">
                                                <div className="flex items-center"><Coffee className="mr-2 h-4 w-4" /> Short Break</div>
                                            </SelectItem>
                                            <SelectItem value="PERSONAL">
                                                <div className="flex items-center"><User className="mr-2 h-4 w-4" /> Personal</div>
                                            </SelectItem>
                                            <SelectItem value="OTHER">
                                                <div className="flex items-center"><Pause className="mr-2 h-4 w-4" /> Other</div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="customName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Name</FormLabel>
                                    <FormControl>
                                        <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="duration"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Duration (minutes, optional)</FormLabel>
                                    <FormControl>
                                        <Input type="number" placeholder="e.g. 60" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="submit" disabled={isLoading} className="bg-yellow-600 hover:bg-yellow-700 text-white">
                                {isLoading ? "Pausing..." : "Start Pause"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
