import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

export const validate =
    (schema: ZodSchema) =>
        async (req: Request, res: Response, next: NextFunction) => {
            try {
                await schema.parseAsync({
                    body: req.body,
                    query: req.query,
                    params: req.params,
                });
                return next();
            } catch (error) {
                if (error instanceof ZodError) {
                    return res.status(400).json({
                        status: 'error',
                        message: 'Validation failed',
                        errors: (error as any).errors.map((e: any) => {
                            return {
                                field: e.path.join('.'),
                                message: e.message,
                            };
                        }),
                    });
                }
                return next(error);
            }
        };
