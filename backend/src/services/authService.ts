import { PrismaClient, User } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError';
import { env } from '../config/env';

const prisma = new PrismaClient();

interface LoginResponse {
    user: Omit<User, 'password'>;
    token: string;
}

export class AuthService {
    async login(email: string, password: string): Promise<LoginResponse> {
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            throw new AppError('INVALID_CREDENTIALS', 401);
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            throw new AppError('INVALID_CREDENTIALS', 401);
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email },
            env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        const { password: _, ...userWithoutPassword } = user;

        return {
            user: userWithoutPassword,
            token,
        };
    }

    verifyToken(token: string): { userId: string; email: string } {
        try {
            const decoded = jwt.verify(token, env.JWT_SECRET) as {
                userId: string;
                email: string;
            };
            return decoded;
        } catch (error) {
            throw new AppError('INVALID_TOKEN', 401);
        }
    }
}
