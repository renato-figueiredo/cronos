import { PrismaClient } from '@prisma/client';
import { AppError } from '../utils/AppError';
import { startOfDay, endOfDay, subDays, startOfMonth, endOfMonth, format } from 'date-fns';

const prisma = new PrismaClient();

export class ReportService {
    // Get tasks completed within a date range
    async getTasksCompletedByDay(userId: string, startDate: Date, endDate: Date) {
        const tasks = await prisma.task.findMany({
            where: {
                userId,
                statusId: 3, // COMPLETED
                updatedAt: {
                    gte: startOfDay(startDate),
                    lte: endOfDay(endDate),
                },
            },
            include: {
                project: { select: { id: true, name: true, isSystem: true } },
            },
            orderBy: {
                updatedAt: 'desc',
            },
        });

        // Group by day
        const tasksByDay: Record<string, number> = {};
        tasks.forEach(task => {
            const day = format(new Date(task.updatedAt), 'yyy-MM-dd');
            tasksByDay[day] = (tasksByDay[day] || 0) + 1;
        });

        return {
            tasks,
            summary: Object.entries(tasksByDay).map(([date, count]) => ({
                date,
                count,
            })),
        };
    }

    // Get hours worked per day
    async getHoursWorkedByDay(userId: string, startDate: Date, endDate: Date) {
        const tasks = await prisma.task.findMany({
            where: {
                userId,
                createdAt: {
                    gte: startOfDay(startDate),
                    lte: endOfDay(endDate),
                },
            },
            select: {
                id: true,
                title: true,
                duration: true,
                createdAt: true,
                project: { select: { name: true, isSystem: true } },
            },
        });

        // Group by day
        const hoursByDay: Record<string, number> = {};
        tasks.forEach(task => {
            const day = format(new Date(task.createdAt), 'yyyy-MM-dd');
            const hours = task.duration / 3600; // Convert seconds to hours
            hoursByDay[day] = (hoursByDay[day] || 0) + hours;
        });

        return {
            summary: Object.entries(hoursByDay).map(([date, hours]) => ({
                date,
                hours: Number(hours.toFixed(2)),
            })),
            tasks,
        };
    }

    // Get monthly summary
    async getMonthlySummary(userId: string, year: number, month: number) {
        const startDate = startOfMonth(new Date(year, month - 1));
        const endDate = endOfMonth(new Date(year, month - 1));

        const completedTasks = await prisma.task.count({
            where: {
                userId,
                statusId: 3, // COMPLETED
                updatedAt: {
                    gte: startDate,
                    lte: endDate,
                },
            },
        });

        const allTasks = await prisma.task.findMany({
            where: {
                userId,
                createdAt: {
                    gte: startDate,
                    lte: endDate,
                },
            },
            select: {
                duration: true,
            },
        });

        const totalSeconds = allTasks.reduce((sum, task) => sum + task.duration, 0);
        const totalHours = totalSeconds / 3600;
        const daysInMonth = endOfMonth(startDate).getDate();
        const averageHoursPerDay = totalHours / daysInMonth;

        return {
            month: format(startDate, 'MMMM yyyy'),
            completedTasks,
            totalTasks: allTasks.length,
            totalHours: Number(totalHours.toFixed(2)),
            averageHoursPerDay: Number(averageHoursPerDay.toFixed(2)),
        };
    }

    // Get detailed task report for export
    async getDetailedTaskReport(userId: string, startDate: Date, endDate: Date) {
        const tasks = await prisma.task.findMany({
            where: {
                userId,
                createdAt: {
                    gte: startOfDay(startDate),
                    lte: endOfDay(endDate),
                },
            },
            include: {
                project: { select: { id: true, name: true } },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return tasks.map(task => ({
            id: task.id,
            title: task.title,
            description: task.description || '',
            project: task.project?.name || 'No Project',
            status: task.statusId,
            priority: task.priority,
            duration: task.duration,
            durationFormatted: this.formatDuration(task.duration),
            createdAt: format(new Date(task.createdAt), 'yyyy-MM-dd HH:mm'),
            updatedAt: format(new Date(task.updatedAt), 'yyyy-MM-dd HH:mm'),
        }));
    }

    private formatDuration(seconds: number): string {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        return `${hours}h ${minutes}m`;
    }
}
