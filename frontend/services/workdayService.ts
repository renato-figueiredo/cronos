import api from '@/lib/api';

export interface Workday {
    id: string;
    date: string;
    startTime: string;
    endTime?: string;
    userId: string;
    active: boolean;
}

export const workdayService = {
    async getStatus(): Promise<{ active: boolean; workday: Workday | null }> {
        try {
            const response = await api.get('/workdays/active');
            if (response.status === 204 || !response.data) {
                return { active: false, workday: null };
            }
            return { active: true, workday: response.data };
        } catch (error) {
            return { active: false, workday: null };
        }
    },

    async startWorkday(): Promise<Workday> {
        const response = await api.post('/workdays/start', {});
        return response.data;
    },

    async endWorkday(): Promise<Workday> {
        const response = await api.post('/workdays/end', {});
        return response.data;
    },

    async listWorkdays(): Promise<Workday[]> {
        const response = await api.get('/workdays');
        return response.data;
    },

    async getWorkdaysByDate(date: string): Promise<Workday[]> {
        const response = await api.get(`/workdays/date/${date}`);
        return response.data;
    },

    async getTodayWorkdays(): Promise<Workday[]> {
        const today = new Date().toISOString().split('T')[0];
        return this.getWorkdaysByDate(today);
    }
};
