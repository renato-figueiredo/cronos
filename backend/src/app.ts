import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { specs } from './config/swagger';
import { errorHandler } from './middlewares/errorHandler';
import userRoutes from './routes/userRoutes';
import projectRoutes from './routes/projectRoutes';
import taskRoutes from './routes/taskRoutes';
import authRoutes from './routes/authRoutes';

const app = express();

console.log('🚀 Initializing application...');

// Public Documentation (Redoc) - MOVED TO TOP FOR DEBUGGING
app.get('/docs', (req, res) => {
    console.log('📚 Serving Redoc HTML');
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>API Cronos Docs</title>
            <meta charset="utf-8"/>
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <link href="https://fonts.googleapis.com/css?family=Montserrat:300,400,700|Roboto:300,400,700" rel="stylesheet">
            <style>
                body { margin: 0; padding: 0; }
            </style>
        </head>
        <body>
            <redoc spec-url='/api-docs-json'></redoc>
            <script src="https://cdn.redoc.ly/redoc/latest/bundles/redoc.standalone.js"> </script>
        </body>
        </html>
    `);
});

// Configure Helmet with exceptions for Redoc
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
                scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.redoc.ly'],
                imgSrc: ["'self'", 'data:', 'https:'],
                fontSrc: ["'self'", 'https://fonts.gstatic.com'],
                connectSrc: ["'self'"],
                workerSrc: ["'self'", 'blob:'],
                objectSrc: ["'none'"],
            },
        },
    })
);
app.use(cors());
app.use(express.json());

// Serve the raw JSON spec for Redoc
app.get('/api-docs-json', (req, res) => {
    console.log('📄 Serving API Spec JSON');
    res.setHeader('Content-Type', 'application/json');
    res.send(specs);
});



app.get('/', (req, res) => {
    res.redirect('/docs');
});

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

import workdayRoutes from './routes/workdayRoutes';
import taskTemplateRoutes from './routes/taskTemplateRoutes';
import reportRoutes from './routes/reportRoutes';

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/workdays', workdayRoutes);
app.use('/api/task-templates', taskTemplateRoutes);
app.use('/api/reports', reportRoutes);

// Global Error Handler
app.use(errorHandler);

import http from 'http';
import { Server } from 'socket.io';
import { setupWebSocket } from './websocket/socket';

const PORT = env.PORT || 3000;

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*', // Configure this properly in production
        methods: ['GET', 'POST']
    }
});

setupWebSocket(io);

import { TimerHandler } from './websocket/timerHandler';
const timerHandler = new TimerHandler(io);
app.set('timerHandler', timerHandler);

// Make io accessible in routes if needed (e.g. app.set('io', io))
app.set('io', io);

if (require.main === module) {
    server.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

export { app, io }; // Export io for testing or other uses if needed
export default app;
