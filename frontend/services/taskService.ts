import api from '@/lib/api';

export interface Task {
    id: string;
    title: string;
    description?: string;
    statusId: number;
    status: {
        id: number;
        code: string;
        description: string;
    };
    priority: string;
    dueDate?: string;
    projectId?: string;
    project?: { id: string; name: string; isSystem?: boolean };
    startTime?: string;
    endTime?: string;
    duration: number; // in seconds
    isRunning?: boolean;
}

export const taskService = {
    async getActiveTask(): Promise<Task | null> {
        const response = await api.get('/tasks/active');
        // Handle 204 No Content
        if (response.status === 204 || !response.data) {
            return null;
        }
        return response.data;
    },

    async getTasks(filters?: { status?: string; projectId?: string }): Promise<Task[]> {
        const response = await api.get('/tasks', { params: filters });
        return response.data;
    },

    async getRecentTasks(): Promise<Task[]> {
        const response = await api.get('/tasks');
        return response.data;
    },

    async createTask(data: { title: string; projectId?: string; description?: string }): Promise<Task> {
        const response = await api.post('/tasks', data);
        return response.data;
    },

    async updateTask(taskId: string, data: Partial<Task>): Promise<Task> {
        const response = await api.put(`/tasks/${taskId}`, data);
        return response.data;
    },

    async deleteTask(taskId: string): Promise<void> {
        await api.delete(`/tasks/${taskId}`);
    },

    async createRetroactiveTask(data: {
        title: string;
        description?: string;
        projectId?: string;
        targetDate: Date;
        duration: number;
    }): Promise<Task> {
        const response = await api.post('/tasks/retroactive', data);
        return response.data;
    },

    async startTask(taskId: string): Promise<Task> {
        const response = await api.post(`/tasks/${taskId}/start`);
        return response.data;
    },

    async stopTask(taskId: string): Promise<Task> {
        const response = await api.post(`/tasks/${taskId}/stop`);
        return response.data;
    }
};
