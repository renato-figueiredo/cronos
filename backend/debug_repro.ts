
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { env } from './src/config/env';

const prisma = new PrismaClient();

async function main() {
    try {
        const user = await prisma.user.findFirst();
        if (!user) {
            console.error('No user found');
            return;
        }

        const token = jwt.sign({ id: user.id }, env.JWT_SECRET, { expiresIn: '1d' });
        console.log('User ID:', user.id);
        console.log('Token:', token);

        try {
            const response = await fetch('http://localhost:3000/api/workdays/start', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({})
            });

            const data = await response.json();
            console.log('Response Status:', response.status);
            console.log('Response Data:', data);
        } catch (error) {
            console.error('Fetch error:', error);
        }

    } catch (error) {
        console.error('Script error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
