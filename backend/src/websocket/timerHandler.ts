import { Server } from 'socket.io';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class TimerHandler {
    private io: Server;
    private checkInterval: NodeJS.Timeout | null = null;

    constructor(io: Server) {
        this.io = io;
        this.startMonitoring();
    }

    private startMonitoring() {
        // Check every minute for fixed-time tasks that exceeded their limit
        this.checkInterval = setInterval(async () => {
            await this.checkFixedTimeTasks();
        }, 60000); // 1 minute
    }

    private async checkFixedTimeTasks() {
        try {
            // Find running tasks that are fixed-time and haven't sent an alert yet
            const runningTasks = await prisma.task.findMany({
                where: {
                    isRunning: true,
                    isFixedTime: true,
                    alertSent: false,
                    startTime: { not: null }
                }
            });

            const now = new Date();

            for (const task of runningTasks) {
                if (!task.startTime || !task.fixedMinutes) continue;

                const elapsedSeconds = Math.floor((now.getTime() - task.startTime.getTime()) / 1000) + task.duration;
                const limitSeconds = task.fixedMinutes * 60;

                if (elapsedSeconds >= limitSeconds) {
                    // Send alert
                    this.io.to(task.userId).emit('task:alert', {
                        taskId: task.id,
                        message: `Time limit of ${task.fixedMinutes}m exceeded for task "${task.title}"`,
                        exceededBy: elapsedSeconds - limitSeconds
                    });

                    // Mark alert as sent
                    await prisma.task.update({
                        where: { id: task.id },
                        data: { alertSent: true }
                    });
                }
            }
        } catch (error) {
            console.error('Error checking fixed time tasks:', error);
        }
    }

    public notifyTaskStarted(userId: string, task: any) {
        this.io.to(userId).emit('task:started', task);
    }

    public notifyTaskStopped(userId: string, task: any) {
        this.io.to(userId).emit('task:stopped', task);
    }

    public notifyWorkdayStarted(userId: string, workday: any) {
        this.io.to(userId).emit('workday:started', workday);
    }

    public notifyWorkdayEnded(userId: string, workday: any) {
        this.io.to(userId).emit('workday:ended', workday);
    }
}
