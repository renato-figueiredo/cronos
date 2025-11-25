import { Request, Response, NextFunction } from 'express';
import { TaskTemplateService } from '../services/taskTemplateService';

const taskTemplateService = new TaskTemplateService();

export class TaskTemplateController {
    createTemplate = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.userId;
            const template = await taskTemplateService.createTemplate(userId, req.body);
            res.status(201).json(template);
        } catch (error) {
            next(error);
        }
    };

    getTemplates = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.userId;
            const templates = await taskTemplateService.getTemplates(userId);
            res.status(200).json(templates);
        } catch (error) {
            next(error);
        }
    };

    deleteTemplate = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.userId;
            const { id } = req.params;
            await taskTemplateService.deleteTemplate(userId, id);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    };

    useTemplate = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.userId;
            const { id } = req.params;
            const { workdayId } = req.body;

            const task = await taskTemplateService.useTemplate(userId, id, workdayId);
            res.status(201).json(task);
        } catch (error) {
            next(error);
        }
    };
}
