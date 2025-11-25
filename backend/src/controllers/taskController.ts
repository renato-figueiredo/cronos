import { Request, Response, NextFunction } from 'express';
import { TaskService } from '../services/taskService';
import { TimerHandler } from '../websocket/timerHandler';

export class TaskController {
    private getService(req: Request): TaskService {
        const timerHandler = req.app.get('timerHandler') as TimerHandler;
        return new TaskService(timerHandler);
    }

    create = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.userId;
            if (!userId) {
                return res.status(401).json({ message: 'User not authenticated' });
            }

            const taskService = this.getService(req);
            const task = await taskService.createTask({
                ...req.body,
                userId,
            });
            res.status(201).json(task);
        } catch (error) {
            next(error);
        }
    };

    getAll = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const taskService = this.getService(req);
            const filters = {
                userId: req.query.userId as string,
                projectId: req.query.projectId as string,
                status: req.query.status as string,
            };
            const tasks = await taskService.getAllTasks(filters);
            res.status(200).json(tasks);
        } catch (error) {
            next(error);
        }
    };

    getOne = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const taskService = this.getService(req);
            const task = await taskService.getTaskById(req.params.id);
            res.status(200).json(task);
        } catch (error) {
            next(error);
        }
    };

    update = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const taskService = this.getService(req);
            const task = await taskService.updateTask(req.params.id, req.body);
            res.status(200).json(task);
        } catch (error) {
            next(error);
        }
    };

    delete = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const taskService = this.getService(req);
            await taskService.deleteTask(req.params.id);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    };

    startTimer = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.userId;
            const taskService = this.getService(req);
            const task = await taskService.startTimer(req.params.id, userId);
            res.status(200).json(task);
        } catch (error) {
            next(error);
        }
    };

    stopTimer = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.userId;
            const taskService = this.getService(req);
            const task = await taskService.stopTimer(req.params.id, userId);
            res.status(200).json(task);
        } catch (error) {
            next(error);
        }
    };

    createRetroactive = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.userId;
            const taskService = this.getService(req);
            const task = await taskService.createRetroactiveTask({
                ...req.body,
                userId
            });
            res.status(201).json(task);
        } catch (error) {
            next(error);
        }
    };
}
