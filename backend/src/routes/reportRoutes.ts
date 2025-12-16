import { Router } from 'express';
import { ReportController } from '../controllers/reportController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();
const reportController = new ReportController();

// All routes require authentication
router.use(authMiddleware);

// GET /api/reports/tasks-completed?period=7
router.get('/tasks-completed', (req, res) => reportController.getTasksCompletedByDay(req, res));

// GET /api/reports/hours-worked?period=30
router.get('/hours-worked', (req, res) => reportController.getHoursWorkedByDay(req, res));

// GET /api/reports/monthly-summary?year=2025&month=12
router.get('/monthly-summary', (req, res) => reportController.getMonthlySummary(req, res));

// GET /api/reports/detailed?period=30
router.get('/detailed', (req, res) => reportController.getDetailedReport(req, res));

export default router;
