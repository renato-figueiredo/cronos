import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { PrismaClient } from '@prisma/client';

let prisma: PrismaClient;
let token: string;
let userId: string;

describe('Task Template API', () => {
    beforeAll(async () => {
        const url = process.env.DATABASE_URL?.replace(/^["']|["']$/g, '').trim();
        prisma = new PrismaClient({
            datasources: {
                db: {
                    url: url,
                },
            },
        });

        await prisma.taskTemplate.deleteMany();
        await prisma.task.deleteMany();
        await prisma.workday.deleteMany();
        await prisma.project.deleteMany();
        await prisma.user.deleteMany();

        const userRes = await request(app).post('/api/users').send({
            name: 'Template User',
            email: 'template@test.com',
            password: 'Password123!',
        });
        userId = userRes.body.id;

        const loginRes = await request(app).post('/api/auth/login').send({
            email: 'template@test.com',
            password: 'Password123!',
        });
        token = loginRes.body.token;
    });

    afterAll(async () => {
        await prisma.$disconnect();
    });

    let templateId: string;

    it('should create a task template', async () => {
        const res = await request(app)
            .post('/api/task-templates')
            .set('Authorization', `Bearer ${token}`)
            .send({
                name: 'Daily Standup',
                title: 'Attend Standup',
                description: 'Daily team sync',
                priority: 'medium',
                estimatedMinutes: 15
            });

        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('id');
        expect(res.body.title).toBe('Attend Standup');
        templateId = res.body.id;
    });

    it('should list task templates', async () => {
        const res = await request(app)
            .get('/api/task-templates')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toEqual(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBe(1);
        expect(res.body[0].id).toBe(templateId);
    });

    it('should use a template to create a task', async () => {
        // First start a workday
        await request(app)
            .post('/api/workdays/start')
            .set('Authorization', `Bearer ${token}`)
            .send({});

        const res = await request(app)
            .post(`/api/task-templates/${templateId}/use`)
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('id');
        expect(res.body.title).toBe('Attend Standup');
    });

    it('should delete a template', async () => {
        const res = await request(app)
            .delete(`/api/task-templates/${templateId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toEqual(204);
    });
});
