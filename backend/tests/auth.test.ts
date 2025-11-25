import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { PrismaClient } from '@prisma/client';

let prisma: PrismaClient;

describe('Auth API', () => {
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
    });

    afterAll(async () => {
        await prisma.$disconnect();
    });

    it('should register a user', async () => {
        const res = await request(app).post('/api/users').send({
            name: 'Auth Test User',
            email: 'auth@example.com',
            password: 'Password123!',
        });
        expect(res.statusCode).toEqual(201);
        expect(res.body.email).toBe('auth@example.com');
    });

    it('should login with valid credentials', async () => {
        const res = await request(app).post('/api/auth/login').send({
            email: 'auth@example.com',
            password: 'Password123!',
        });

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('token');
        expect(res.body).toHaveProperty('user');
        expect(res.body.user.email).toBe('auth@example.com');
        expect(res.body.user).not.toHaveProperty('password');
    });

    it('should not login with invalid credentials', async () => {
        const res = await request(app).post('/api/auth/login').send({
            email: 'auth@example.com',
            password: 'wrongpassword',
        });

        expect(res.statusCode).toEqual(401);
    });

    it('should not access protected route without token', async () => {
        const res = await request(app).get('/api/projects');
        expect(res.statusCode).toEqual(401);
    });

    it('should access protected route with valid token', async () => {
        const loginRes = await request(app).post('/api/auth/login').send({
            email: 'auth@example.com',
            password: 'Password123!',
        });

        const token = loginRes.body.token;

        const res = await request(app)
            .get('/api/projects')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toEqual(200);
    });
});
