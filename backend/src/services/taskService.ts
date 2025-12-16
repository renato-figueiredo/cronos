import { PrismaClient, Task } from '@prisma/client';
import { AppError } from '../utils/AppError';
import { WorkdayService } from './workdayService';
import { TimerHandler } from '../websocket/timerHandler';

const prisma = new PrismaClient();

export class TaskService {
    private timerHandler?: TimerHandler;

    constructor(timerHandler?: TimerHandler) {
        this.timerHandler = timerHandler;
    }
    async createTask(data: {
        title: string;
        description?: string;
        projectId?: string;
        userId: string;
        priority?: string;
        dueDate?: Date;
    }): Promise<Task> {
        // Verify user
        const user = await prisma.user.findUnique({ where: { id: data.userId } });
        if (!user) throw new AppError('USER_NOT_FOUND', 404);

        // Verify project if provided
        if (data.projectId) {
            const project = await prisma.project.findUnique({ where: { id: data.projectId } });
            if (!project) throw new AppError('PROJECT_NOT_FOUND', 404);
        }

        return await prisma.task.create({
            data: {
                title: data.title,
                description: data.description,
                projectId: data.projectId,
                userId: data.userId,
                priority: data.priority || 'medium',
                dueDate: data.dueDate,
            },
        });
    }

    async getAllTasks(filters: { userId?: string; projectId?: string; statusId?: number }): Promise<Task[]> {
        const where: any = {};
        if (filters.userId) where.userId = filters.userId;
        if (filters.projectId) where.projectId = filters.projectId;
        if (filters.statusId) where.statusId = filters.statusId;

        return await prisma.task.findMany({
            where,
            include: {
                project: { select: { id: true, name: true, isSystem: true } },
                status: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async getTaskById(id: string): Promise<Task> {
        const task = await prisma.task.findUnique({
            where: { id },
            include: {
                project: { select: { id: true, name: true, isSystem: true } },
                status: true,
            },
        });

        if (!task) throw new AppError('TASK_NOT_FOUND', 404);
        return task;
    }

    async updateTask(id: string, data: Partial<Task>): Promise<Task> {
        const task = await prisma.task.findUnique({ where: { id } });
        if (!task) throw new AppError('TASK_NOT_FOUND', 404);

        return await prisma.task.update({
            where: { id },
            data,
        });
    }

    async deleteTask(id: string): Promise<void> {
        const task = await prisma.task.findUnique({ where: { id } });
        if (!task) throw new AppError('TASK_NOT_FOUND', 404);

        await prisma.task.delete({ where: { id } });
    }

    // Timer Logic
    async startTimer(id: string, userId: string): Promise<Task> {
        const task = await prisma.task.findUnique({ where: { id } });
        if (!task) throw new AppError('TASK_NOT_FOUND', 404);
        if (task.userId !== userId) throw new AppError('UNAUTHORIZED', 403);

        if (task.isRunning) {
            throw new AppError('TIMER_ALREADY_RUNNING', 400);
        }

        if (task.statusId === 3) { // COMPLETED
            throw new AppError('TASK_ALREADY_COMPLETED', 400);
        }

        // Check if ANY other task is running and stop it - REMOVED FOR CONCURRENCY
        // const activeTask = await prisma.task.findFirst({
        //     where: {
        //         userId,
        //         isRunning: true
        //     }
        // });

        // if (activeTask) {
        //     await this.stopTimer(activeTask.id, userId);
        // }

        // Check active workday
        const activeWorkday = await prisma.workday.findFirst({
            where: { userId, isActive: true }
        });

        if (!activeWorkday) {
            // Check user preferences for auto-start
            const user = await prisma.user.findUnique({ where: { id: userId } });
            const prefs = user?.preferences as { autoStartWorkday?: boolean } | null;

            if (prefs?.autoStartWorkday) {
                // Auto-create workday
                const start = new Date();
                const date = new Date(start);
                date.setHours(0, 0, 0, 0);

                await prisma.workday.create({
                    data: {
                        userId,
                        startTime: start,
                        date: date,
                        isActive: true
                    }
                });

                // Fetch the newly created workday
                const newWorkday = await prisma.workday.findFirst({ where: { userId, isActive: true } });
                if (newWorkday) {
                    // Link task to new workday
                    await prisma.task.update({
                        where: { id },
                        data: { workdayId: newWorkday.id }
                    });
                }
            } else {
                throw new AppError('WORKDAY_REQUIRED', 409);
            }
        } else {
            // If task is not linked to any workday, link it to current
            if (!task.workdayId) {
                await prisma.task.update({
                    where: { id },
                    data: { workdayId: activeWorkday.id }
                });
            } else if (task.workdayId !== activeWorkday.id) {
                // Task belongs to a different workday
                // For now, we allow it but maybe we should warn?
                // Or maybe we should relink? Let's keep it simple and just allow for now or throw if strict.
                // throw new AppError('TASK_DIFFERENT_WORKDAY', 400);
            }
        }

        const updatedTask = await prisma.task.update({
            where: { id },
            data: {
                startTime: new Date(),
                isRunning: true
            },
        });

        if (this.timerHandler) {
            this.timerHandler.notifyTaskStarted(userId, updatedTask);
        }

        return updatedTask;
    }

    async stopTimer(id: string, userId: string): Promise<Task> {
        const task = await prisma.task.findUnique({
            where: { id },
            include: {
                project: { select: { isSystem: true } }
            }
        });
        if (!task) throw new AppError('TASK_NOT_FOUND', 404);
        if (task.userId !== userId) throw new AppError('UNAUTHORIZED', 403);

        if (!task.isRunning || !task.startTime) {
            throw new AppError('TIMER_NOT_RUNNING', 400);
        }

        const now = new Date();
        const elapsedSeconds = Math.floor((now.getTime() - task.startTime.getTime()) / 1000);
        const newDuration = task.duration + elapsedSeconds;

        const updatedTask = await prisma.task.update({
            where: { id },
            data: {
                startTime: null,
                isRunning: false,
                duration: newDuration,
                statusId: task.project?.isSystem ? 3 : task.statusId, // Auto-complete system tasks (3=COMPLETED)
            },
            include: {
                project: { select: { id: true, name: true, isSystem: true } }
            }
        });

        if (this.timerHandler) {
            this.timerHandler.notifyTaskStopped(userId, updatedTask);
        }

        return updatedTask;
    }

    async createRetroactiveTask(data: {
        title: string;
        description?: string;
        projectId?: string;
        userId: string;
        targetDate: Date;
        duration: number; // in minutes
    }): Promise<Task> {
        // Verify user
        const user = await prisma.user.findUnique({ where: { id: data.userId } });
        if (!user) throw new AppError('USER_NOT_FOUND', 404);

        // Let's try to find a workday on that date.
        const targetDate = new Date(data.targetDate);
        targetDate.setHours(0, 0, 0, 0);

        const workday = await prisma.workday.findFirst({
            where: {
                userId: data.userId,
                date: targetDate
            }
        });

        // Validate 24h limit
        const workdayService = new WorkdayService();
        await workdayService.validateDailyLimit(data.userId, targetDate, data.duration * 60);

        return await prisma.task.create({
            data: {
                title: data.title,
                description: data.description,
                projectId: data.projectId,
                userId: data.userId,
                duration: data.duration * 60, // Convert minutes to seconds
                statusId: 3, // Retroactive usually implies done (COMPLETED)
                isRetroactive: true,
                createdAt: new Date(data.targetDate),
                updatedAt: new Date(data.targetDate),
                workdayId: workday?.id || null
            }
        });
    }
    async getActiveTask(userId: string): Promise<Task | null> {
        return await prisma.task.findFirst({
            where: {
                userId,
                isRunning: true,
            },
            include: {
                project: { select: { id: true, name: true, isSystem: true } },
                status: true,
            },
        });
    }
}
