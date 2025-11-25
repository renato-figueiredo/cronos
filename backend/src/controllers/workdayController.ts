import { Request, Response, NextFunction } from 'express';
import { WorkdayService } from '../services/workdayService';
import { TimerHandler } from '../websocket/timerHandler';

export class WorkdayController {
    private getService(req: Request): WorkdayService {
        const timerHandler = req.app.get('timerHandler') as TimerHandler;
        return new WorkdayService(timerHandler);
    }

    startWorkday = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.userId;
            const { startTime } = req.body;

            const workdayService = this.getService(req);
            const workday = await workdayService.startWorkday(userId, startTime);
            res.status(201).json(workday);
        } catch (error) {
            next(error);
        }
    };

    endWorkday = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.userId;
            const { endTime } = req.body;

            const workdayService = this.getService(req);
            const workday = await workdayService.endWorkday(userId, endTime);
            res.status(200).json(workday);
        } catch (error) {
            next(error);
        }
    };

    getActiveWorkday = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.userId;
            const workdayService = this.getService(req);
            const workday = await workdayService.getActiveWorkday(userId);

            if (!workday) {
                res.status(404).json({ message: 'No active workday found' });
                return;
            }

            res.status(200).json(workday);
        } catch (error) {
            next(error);
        }
    };

    getWorkdaysByDate = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.userId;
            const { date } = req.params;

            const workdayService = this.getService(req);
            const workdays = await workdayService.getWorkdaysByDate(userId, date);
            res.status(200).json(workdays);
        } catch (error) {
            next(error);
        }
    };
}
