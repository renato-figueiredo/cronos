import { PrismaClient, Project } from '@prisma/client';
import { AppError } from '../utils/AppError';

const prisma = new PrismaClient();

export class ProjectService {
    async createProject(data: { name: string; description?: string; userId: string }): Promise<Project> {
        // Verify if user exists
        const user = await prisma.user.findUnique({
            where: { id: data.userId },
        });

        if (!user) {
            throw new AppError('USER_NOT_FOUND', 404);
        }

        const project = await prisma.project.create({
            data: {
                name: data.name,
                description: data.description,
                userId: data.userId,
            },
        });

        return project;
    }

    async getProjectById(id: string): Promise<Project> {
        const project = await prisma.project.findUnique({
            where: { id },
            include: { user: { select: { id: true, name: true, email: true } } }, // Include basic user info
        });

        if (!project) {
            throw new AppError('PROJECT_NOT_FOUND', 404);
        }

        return project;
    }

    async getAllProjects(userId: string): Promise<Project[]> {
        return await prisma.project.findMany({
            where: {
                userId,
                isSystem: false // Hide system projects by default
            },
            include: { user: { select: { id: true, name: true, email: true } } },
        });
    }

    async getOrCreateSystemProject(userId: string): Promise<Project> {
        let project = await prisma.project.findFirst({
            where: {
                userId,
                isSystem: true
            }
        });

        if (!project) {
            project = await prisma.project.create({
                data: {
                    name: "Internal",
                    description: "System project for internal tasks like pauses.",
                    userId,
                    isSystem: true
                }
            });
        }

        return project;
    }

    async updateProject(id: string, data: Partial<Project>): Promise<Project> {
        const project = await prisma.project.findUnique({ where: { id } });

        if (!project) {
            throw new AppError('PROJECT_NOT_FOUND', 404);
        }

        return await prisma.project.update({
            where: { id },
            data,
        });
    }

    async deleteProject(id: string): Promise<void> {
        const project = await prisma.project.findUnique({ where: { id } });

        if (!project) {
            throw new AppError('PROJECT_NOT_FOUND', 404);
        }

        await prisma.project.delete({ where: { id } });
    }
}
