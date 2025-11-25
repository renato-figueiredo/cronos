import { PrismaClient, Workday } from '@prisma/client';
import { AppError } from '../utils/AppError';
import { TimerHandler } from '../websocket/timerHandler';

const prisma = new PrismaClient();

export class WorkdayService {
    private timerHandler?: TimerHandler;

    constructor(timerHandler?: TimerHandler) {
        this.timerHandler = timerHandler;
    }
    async startWorkday(userId: string, startTime?: Date): Promise<Workday> {
        const start = startTime ? new Date(startTime) : new Date();

        // Validate start time is not in future
        if (start > new Date()) {
            throw new AppError('START_TIME_IN_FUTURE', 400);
        }

        const date = new Date(start);
        date.setHours(0, 0, 0, 0); // Normalize to date only

        // Check if there is already an active workday
        const activeWorkday = await prisma.workday.findFirst({
            where: {
                userId,
                isActive: true,
            },
        });

        if (activeWorkday) {
            throw new AppError('WORKDAY_ALREADY_ACTIVE', 409);
        }

        // Check for overlaps with existing workdays on the same date
        // We ensure the new start time is after the last ended workday on this date
        const lastWorkday = await prisma.workday.findFirst({
            where: {
                userId,
                date: date,
                isActive: false,
            },
            orderBy: {
                endTime: 'desc',
            },
        });

        if (lastWorkday && lastWorkday.endTime && start < lastWorkday.endTime) {
            throw new AppError('WORKDAY_OVERLAP', 400);
        }

        const newWorkday = await prisma.workday.create({
            data: {
                userId,
                startTime: start,
                date: date,
                isActive: true,
            },
        });

        if (this.timerHandler) {
            this.timerHandler.notifyWorkdayStarted(userId, newWorkday);
        }

        return newWorkday;
    }

    async endWorkday(userId: string, endTime?: Date): Promise<Workday> {
        const activeWorkday = await prisma.workday.findFirst({
            where: {
                userId,
                isActive: true,
            },
        });

        if (!activeWorkday) {
            throw new AppError('NO_ACTIVE_WORKDAY', 404);
        }

        const end = endTime ? new Date(endTime) : new Date();

        if (end < activeWorkday.startTime) {
            throw new AppError('END_TIME_BEFORE_START', 400);
        }

        // Calculate total duration of this workday
        // We could validate 24h limit here if needed, but tasks enforce it mostly.

        const endedWorkday = await prisma.workday.update({
            where: { id: activeWorkday.id },
            data: {
                endTime: end,
                isActive: false,
            },
        });

        if (this.timerHandler) {
            this.timerHandler.notifyWorkdayEnded(userId, endedWorkday);
        }

        return endedWorkday;
    }

    async getActiveWorkday(userId: string): Promise<Workday | null> {
        return await prisma.workday.findFirst({
            where: {
                userId,
                isActive: true,
            },
        });
    }

    async getWorkdaysByDate(userId: string, dateStr: string): Promise<Workday[]> {

        const [year, month, day] = dateStr.split('-').map(Number);
        const date = new Date(year, month - 1, day);
        date.setHours(0, 0, 0, 0);

        return await prisma.workday.findMany({
            where: {
                userId,
                date: date
            },
            include: {
                tasks: true
            },
            orderBy: {
                startTime: 'asc'
            }
        });
    }

    async validateDailyLimit(userId: string, date: Date, additionalSeconds: number): Promise<void> {

        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);

        const workdays = await prisma.workday.findMany({
            where: {
                userId,
                date: startOfDay
            },
            include: {
                tasks: true
            }
        });

        let totalSeconds = 0;
        for (const wd of workdays) {
            for (const task of wd.tasks) {
                totalSeconds += task.duration;
                // If task is running, add elapsed time
                if (task.startTime) {
                    const now = new Date();
                    totalSeconds += Math.floor((now.getTime() - task.startTime.getTime()) / 1000);
                }
            }
        }

        if (totalSeconds + additionalSeconds > 24 * 3600) {
            const remaining = (24 * 3600) - totalSeconds;
            throw new AppError('DAILY_LIMIT_EXCEEDED', 400);
        }
    }
}
