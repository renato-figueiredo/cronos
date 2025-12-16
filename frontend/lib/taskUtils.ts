import { Task } from "@/services/taskService";

export function isSystemTask(task: Task): boolean {
    return !!task.project?.isSystem;
}
