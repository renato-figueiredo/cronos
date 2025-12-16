import { Request, Response } from 'express';
import { ReportService } from '../services/reportService';
import { subDays } from 'date-fns';

const reportService = new ReportService();

export class ReportController {
    async getTasksCompletedByDay(req: Request, res: Response) {
        try {
            const userId = req.user!.userId;
            const { period = '7' } = req.query;

            const days = parseInt(period as string);
            const endDate = new Date();
            const startDate = subDays(endDate, days);

            const data = await reportService.getTasksCompletedByDay(userId, startDate, endDate);
            res.json(data);
        } catch (error) {
            console.error('Error getting tasks completed report:', error);
            res.status(500).json({ message: 'Failed to generate report' });
        }
    }

    async getHoursWorkedByDay(req: Request, res: Response) {
        try {
            const userId = req.user!.userId;
            const { period = '7' } = req.query;

            const days = parseInt(period as string);
            const endDate = new Date();
            const startDate = subDays(endDate, days);

            const data = await reportService.getHoursWorkedByDay(userId, startDate, endDate);
            res.json(data);
        } catch (error) {
            console.error('Error getting hours worked report:', error);
            res.status(500).json({ message: 'Failed to generate report' });
        }
    }

    async getMonthlySummary(req: Request, res: Response) {
        try {
            const userId = req.user!.userId;
            const { year, month } = req.query;

            const currentDate = new Date();
            const targetYear = year ? parseInt(year as string) : currentDate.getFullYear();
            const targetMonth = month ? parseInt(month as string) : currentDate.getMonth() + 1;

            const data = await reportService.getMonthlySummary(userId, targetYear, targetMonth);
            res.json(data);
        } catch (error) {
            console.error('Error getting monthly summary:', error);
            res.status(500).json({ message: 'Failed to generate report' });
        }
    }

    async getDetailedReport(req: Request, res: Response) {
        try {
            const userId = req.user!.userId;
            const { period = '30' } = req.query;

            const days = parseInt(period as string);
            const endDate = new Date();
            const startDate = subDays(endDate, days);

            const data = await reportService.getDetailedTaskReport(userId, startDate, endDate);
            res.json(data);
        } catch (error) {
            console.error('Error getting detailed report:', error);
            res.status(500).json({ message: 'Failed to generate report' });
        }
    }
}
