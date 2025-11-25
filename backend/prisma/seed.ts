import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');



    // Create test user
    const hashedPassword = await bcrypt.hash('test123', 10);
    const user = await prisma.user.upsert({
        where: { email: 'test@cronos.com' },
        update: {},
        create: {
            name: 'Test User',
            email: 'test@cronos.com',
            password: hashedPassword,
        },
    });

    console.log('✅ Test user ready');

    // Create Projects
    const project1 = await prisma.project.create({
        data: {
            name: 'Website Redesign',
            description: 'Overhaul of the corporate website with new branding.',
            userId: user.id,
            tasks: {
                create: [
                    {
                        title: 'Design Mockups',
                        description: 'Create Figma mockups for homepage and about page.',
                        status: 'COMPLETED',
                        userId: user.id,
                    },
                    {
                        title: 'Frontend Development',
                        description: 'Implement React components based on designs.',
                        status: 'IN_PROGRESS',
                        userId: user.id,
                    },
                    {
                        title: 'Backend API Integration',
                        description: 'Connect frontend to the CMS API.',
                        status: 'PENDING',
                        userId: user.id,
                    },
                ],
            },
        },
    });

    const project2 = await prisma.project.create({
        data: {
            name: 'Mobile App Launch',
            description: 'Launch the new iOS and Android apps.',
            userId: user.id,
            tasks: {
                create: [
                    {
                        title: 'App Store Submission',
                        description: 'Prepare assets and submit to Apple App Store.',
                        status: 'PENDING',
                        userId: user.id,
                    },
                    {
                        title: 'Beta Testing',
                        description: 'Coordinate with beta testers via TestFlight.',
                        status: 'IN_PROGRESS',
                        userId: user.id,
                    },
                ],
            },
        },
    });

    console.log('✅ Sample data created:');
    console.log(`   Project: ${project1.name} (${await prisma.task.count({ where: { projectId: project1.id } })} tasks)`);
    console.log(`   Project: ${project2.name} (${await prisma.task.count({ where: { projectId: project2.id } })} tasks)`);
}

main()
    .catch((e) => {
        console.error('❌ Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
