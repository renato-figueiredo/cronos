import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { PrismaClient } from '@prisma/client';

let prisma: PrismaClient;

describe('i18n Verification', () => {
    beforeAll(async () => {
        const url = process.env.DATABASE_URL?.replace(/^["']|["']$/g, '').trim();
        prisma = new PrismaClient({
            datasources: {
                db: {
                    url: url,
                },
            },
        });
        await prisma.user.deleteMany();
    });

    afterAll(async () => {
        await prisma.$disconnect();
    });

    it('should return English error message when Accept-Language is en', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .set('Accept-Language', 'en')
            .send({
                email: 'nonexistent@example.com',
                password: 'password'
            });

        expect(res.statusCode).toEqual(401);
        expect(res.body.message).toBe('Invalid credentials');
    });

    it('should return Portuguese error message when Accept-Language is pt-br', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .set('Accept-Language', 'pt-br')
            .send({
                email: 'nonexistent@example.com',
                password: 'password'
            });

        expect(res.statusCode).toEqual(401);
        expect(res.body.message).toBe('Credenciais inválidas');
    });

    it('should return Portuguese error message by default', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'nonexistent@example.com',
                password: 'password'
            });

        expect(res.statusCode).toEqual(401);
        expect(res.body.message).toBe('Credenciais inválidas');
    });
});
