import request from 'supertest';
import app from '../src/app';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Documentation Access', () => {
    afterAll(async () => {
        await prisma.$disconnect();
    });

    it('should access public docs (Redoc)', async () => {
        const res = await request(app).get('/docs');
        expect(res.statusCode).toEqual(200);
        expect(res.text).toContain('redoc');
        expect(res.text).toContain('API Cronos Docs');
    });

    it('should access JSON spec', async () => {
        const res = await request(app).get('/api-docs-json');
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('openapi');
        expect(res.body.info.title).toBe('API Cronos');
    });

    it('should redirect root to docs', async () => {
        const res = await request(app).get('/');
        expect(res.statusCode).toEqual(302);
        expect(res.header.location).toBe('/docs');
    });
});
