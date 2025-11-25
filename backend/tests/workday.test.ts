import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

let prisma: PrismaClient;
let token: string;
let userId: string;

describe('Workday API', () => {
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
        await prisma.taskTemplate.deleteMany();
        await prisma.task.deleteMany();
        await prisma.workday.deleteMany();
        await prisma.project.deleteMany();
        await prisma.user.deleteMany();

        // Create a user and get token
        const userRes = await request(app).post('/api/users').send({
            name: 'Workday Test User',
            email: 'workday@test.com',
            password: 'Password123!',
        });
        userId = userRes.body.id;

        const loginRes = await request(app).post('/api/auth/login').send({
            email: 'workday@test.com',
            password: 'Password123!',
        });
        token = loginRes.body.token;
    });

    afterAll(async () => {
        await prisma.task.deleteMany();
        await prisma.workday.deleteMany();
        await prisma.user.deleteMany();
        await prisma.$disconnect();
    });

    it('should start a workday', async () => {
        const res = await request(app)
            .post('/api/workdays/start')
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('id');
        expect(res.body.isActive).toBe(true);
        expect(res.body.userId).toBe(userId);
    });

    it('should not start a second active workday', async () => {
        const res = await request(app)
            .post('/api/workdays/start')
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(res.statusCode).toEqual(409); // Conflict
    });

    it('should get the active workday', async () => {
        const res = await request(app)
            .get('/api/workdays/active')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body.isActive).toBe(true);
    });

    it('should end the workday', async () => {
        const res = await request(app)
            .post('/api/workdays/end')
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(res.statusCode).toEqual(200);
        expect(res.body.isActive).toBe(false);
        expect(res.body.endTime).not.toBeNull();
    });

    it('should not end a workday if none is active', async () => {
        const res = await request(app)
            .post('/api/workdays/end')
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(res.statusCode).toEqual(404);
    });

    it('should get workdays by date', async () => {
        // Use the same date logic as the service (or close enough for this test)
        // Better: we rely on the fact that we just started a workday.
        // Let's get the date from the active workday response if possible, or just use current local date.
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const today = `${year}-${month}-${day}`;

        const res = await request(app)
            .get(`/api/workdays/date/${today}`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toEqual(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
    });
});
