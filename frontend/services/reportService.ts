import api from '@/lib/api';

export interface TasksCompletedData {
    tasks: any[];
    summary: {
        date: string;
        count: number;
    }[];
}

export interface HoursWorkedData {
    summary: {
        date: string;
        hours: number;
    }[];
    tasks: any[];
}

export interface MonthlySummary {
    month: string;
    completedTasks: number;
    totalTasks: number;
    totalHours: number;
    averageHoursPerDay: number;
}

export interface DetailedTask {
    id: string;
    title: string;
    description: string;
    project: string;
    status: string;
    priority: string;
    duration: number;
    durationFormatted: string;
    createdAt: string;
    updatedAt: string;
}

export const reportService = {
    async getTasksCompleted(period: string = '7'): Promise<TasksCompletedData> {
        const response = await api.get(`/reports/tasks-completed?period=${period}`);
        return response.data;
    },

    async getHoursWorked(period: string = '7'): Promise<HoursWorkedData> {
        const response = await api.get(`/reports/hours-worked?period=${period}`);
        return response.data;
    },

    async getMonthlySummary(year?: number, month?: number): Promise<MonthlySummary> {
        const params = new URLSearchParams();
        if (year) params.append('year', year.toString());
        if (month) params.append('month', month.toString());
        const response = await api.get(`/reports/monthly-summary?${params}`);
        return response.data;
    },

    async getDetailedReport(period: string = '30'): Promise<DetailedTask[]> {
        const response = await api.get(`/reports/detailed?period=${period}`);
        return response.data;
    },
};
