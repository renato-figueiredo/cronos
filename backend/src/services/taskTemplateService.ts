import { PrismaClient, TaskTemplate } from '@prisma/client';
import { AppError } from '../utils/AppError';

const prisma = new PrismaClient();

export class TaskTemplateService {
    async createTemplate(userId: string, data: {
        title: string;
        description?: string;
        priority?: string;
        isFixedTime?: boolean;
        fixedMinutes?: number;
    }): Promise<TaskTemplate> {
        return await prisma.taskTemplate.create({
            data: {
                userId,
                title: data.title,
                description: data.description,
                priority: data.priority || 'medium',
                isFixedTime: data.isFixedTime || false,
                fixedMinutes: data.fixedMinutes,
            },
        });
    }

    async getTemplates(userId: string): Promise<TaskTemplate[]> {
        return await prisma.taskTemplate.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }

    async deleteTemplate(userId: string, templateId: string): Promise<void> {
        const template = await prisma.taskTemplate.findUnique({
            where: { id: templateId },
        });

        if (!template || template.userId !== userId) {
            throw new AppError('TEMPLATE_NOT_FOUND', 404);
        }

        await prisma.taskTemplate.delete({
            where: { id: templateId },
        });
    }

    async useTemplate(userId: string, templateId: string, workdayId: string): Promise<any> {
        const template = await prisma.taskTemplate.findUnique({
            where: { id: templateId },
        });

        if (!template || template.userId !== userId) {
            throw new AppError('TEMPLATE_NOT_FOUND', 404);
        }

        // Create a new task from the template linked to the workday
        return await prisma.task.create({
            data: {
                userId,
                workdayId,
                title: template.title,
                description: template.description,
                priority: template.priority,
                isFixedTime: template.isFixedTime,
                fixedMinutes: template.fixedMinutes,
                statusId: 1, // PENDING
            }
        });
    }
}
