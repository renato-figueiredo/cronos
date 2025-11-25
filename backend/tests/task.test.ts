import request from 'supertest';
import app from '../src/app';
import { PrismaClient } from '@prisma/client';

let prisma: PrismaClient;

describe('Task API', () => {
    beforeAll(async () => {
        const url = process.env.DATABASE_URL?.replace(/^["']|["']$/g, '').trim();
        prisma = new PrismaClient({
            datasources: {
                db: {
                    url: url,
                },
            },
        });
        // Clean database
        await prisma.task.deleteMany();
        await prisma.project.deleteMany();
        await prisma.user.deleteMany();
    });

    afterAll(async () => {
        await prisma.$disconnect();
    });

    let token: string;
    let projectId: string;
    let taskId: string;

    it('should create user, login, and create project', async () => {
        // Create User
        await request(app).post('/api/users').send({
            name: 'Task User',
            email: 'taskuser@example.com',
            password: 'password123',
        });

        // Login
        const loginRes = await request(app).post('/api/auth/login').send({
            email: 'taskuser@example.com',
            password: 'password123',
        });
        token = loginRes.body.token;

        // Create Project
        const projectRes = await request(app)
            .post('/api/projects')
            .set('Authorization', `Bearer ${token}`)
            .send({
                name: 'Task Project',
            });
        projectId = projectRes.body.id;

        expect(token).toBeDefined();
        expect(projectId).toBeDefined();
    });

    it('should create a new task', async () => {
        const res = await request(app)
            .post('/api/tasks')
            .set('Authorization', `Bearer ${token}`)
            .send({
                title: 'New Task',
                description: 'Task Description',
                projectId: projectId,
                priority: 'high',
            });

        expect(res.statusCode).toEqual(201);
        expect(res.body.title).toBe('New Task');
        expect(res.body.priority).toBe('high');
        taskId = res.body.id;
    });

    it('should get all tasks', async () => {
        const res = await request(app)
            .get('/api/tasks')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body.length).toBeGreaterThan(0);
    });

    it('should filter tasks by project', async () => {
        const res = await request(app)
            .get(`/api/tasks?projectId=${projectId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body.length).toBe(1);
        expect(res.body[0].projectId).toBe(projectId);
    });

    it('should start the timer', async () => {
        const res = await request(app)
            .post(`/api/tasks/${taskId}/start`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body.startTime).not.toBeNull();
    });

    it('should not start timer if already running', async () => {
        const res = await request(app)
            .post(`/api/tasks/${taskId}/start`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toEqual(400);
    });

    it('should stop the timer', async () => {
        await new Promise((r) => setTimeout(r, 1100));

        const res = await request(app)
            .post(`/api/tasks/${taskId}/stop`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body.startTime).toBeNull();
        expect(res.body.duration).toBeGreaterThan(0);
    });

    it('should update a task', async () => {
        const res = await request(app)
            .put(`/api/tasks/${taskId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                status: 'completed',
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body.status).toBe('completed');
    });

    it('should delete a task', async () => {
        const res = await request(app)
            .delete(`/api/tasks/${taskId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toEqual(204);
    });
});
