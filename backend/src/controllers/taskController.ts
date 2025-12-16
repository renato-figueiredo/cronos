import { Request, Response, NextFunction } from 'express';

import { TaskService } from '../services/taskService';
import { TimerHandler } from '../websocket/timerHandler';
import { sanitizeResponse } from '../utils/sanitizer';

export class TaskController {
    create = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.userId;
            if (!userId) {
                return res.status(401).json({ message: 'User not authenticated' });
            }

            const taskService = new TaskService();
            const task = await taskService.createTask({
                ...req.body,
                userId,
            });
            res.status(201).json(sanitizeResponse(task));
        } catch (error) {
            next(error);
        }
    };

    getAll = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.userId;
            const filters = {
                userId,
                projectId: req.query.projectId as string,
                status: req.query.status as string,
            };

            const taskService = new TaskService();
            const tasks = await taskService.getAllTasks(filters);
            res.status(200).json(sanitizeResponse(tasks));
        } catch (error) {
            next(error);
        }
    };

    getOne = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const taskService = new TaskService();
            const task = await taskService.getTaskById(id);
            res.status(200).json(sanitizeResponse(task));
        } catch (error) {
            next(error);
        }
    };

    update = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const taskService = new TaskService();
            const task = await taskService.updateTask(id, req.body);
            res.status(200).json(sanitizeResponse(task));
        } catch (error) {
            next(error);
        }
    };

    delete = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const taskService = new TaskService();
            await taskService.deleteTask(id);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    };

    startTimer = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const userId = req.user!.userId;
            const taskService = new TaskService(req.app.get('timerHandler') as TimerHandler);
            const task = await taskService.startTimer(id, userId);
            res.status(200).json(sanitizeResponse(task));
        } catch (error) {
            next(error);
        }
    };

    stopTimer = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const userId = req.user!.userId;
            const taskService = new TaskService(req.app.get('timerHandler') as TimerHandler);
            const task = await taskService.stopTimer(id, userId);
            res.status(200).json(sanitizeResponse(task));
        } catch (error) {
            next(error);
        }
    };

    createRetroactive = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.userId;
            const taskService = new TaskService();
            const task = await taskService.createRetroactiveTask({
                ...req.body,
                userId
            });
            res.status(201).json(sanitizeResponse(task));
        } catch (error) {
            next(error);
        }
    };
    getActiveTask = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.userId;
            const taskService = new TaskService();
            const task = await taskService.getActiveTask(userId);
            if (!task) {
                res.status(204).send();
            } else {
                res.status(200).json(sanitizeResponse(task));
            }
        } catch (error) {
            next(error);
        }
    };
}
