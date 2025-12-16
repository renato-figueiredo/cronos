import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import fs from 'fs';
import path from 'path';

// Load locales
const locales: Record<string, Record<string, string>> = {
    'en': JSON.parse(fs.readFileSync(path.join(__dirname, '../locales/en.json'), 'utf-8')),
    'pt-br': JSON.parse(fs.readFileSync(path.join(__dirname, '../locales/pt-br.json'), 'utf-8')),
};

export const errorHandler = (
    err: Error | AppError,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    console.log('GLOBAL ERROR HANDLER:', err.message);
    if (err.stack) console.log(err.stack);

    // Determine language
    const langHeader = req.headers['accept-language']?.toLowerCase() || 'pt-br';
    let lang = 'pt-br';
    if (langHeader.includes('en')) lang = 'en';

    const translations = locales[lang] || locales['pt-br'];

    if (err instanceof AppError) {
        const message = translations[err.message] || err.message;

        return res.status(err.statusCode).json({
            status: 'error',
            message: message,
            code: err.message
        });
    }

    console.error('ERROR STACK:', err.stack);
    console.error('ERROR DETAILS:', err);

    const internalErrorMsg = translations['INTERNAL_SERVER_ERROR'] || 'Internal Server Error';

    return res.status(500).json({
        status: 'error',
        message: internalErrorMsg,
    });
};
