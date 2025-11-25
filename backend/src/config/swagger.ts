import swaggerJsdoc from 'swagger-jsdoc';
import path from 'path';
import { Request, Response } from 'express';

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API Cronos',
            version: '1.0.0',
            description: 'Documentação da API para o Sistema de Gerenciamento de Projetos Cronos',
            contact: {
                name: 'Desenvolvedor',
            },
        },
        servers: [
            {
                url: 'http://localhost:3000/api',
                description: 'Servidor de Desenvolvimento Local',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
    },
    apis: [path.join(__dirname, '../routes/*.ts')],
};

export const specs = swaggerJsdoc(options);

export const setupSwagger = (app: any) => {
    console.log('🔧 Setting up Redoc routes...');

    // Serve the raw JSON spec for Redoc
    app.get('/api-docs-json', (req: Request, res: Response) => {
        res.setHeader('Content-Type', 'application/json');
        res.send(specs);
    });

    // Public Documentation (Redoc)
    app.get('/docs', (req: Request, res: Response) => {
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
};
