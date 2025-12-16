import api from '@/lib/api';

export interface Project {
    id: string;
    name: string;
    description?: string;
    userId: string;
    isSystem: boolean;
}

export const projectService = {
    async getAllProjects(): Promise<Project[]> {
        const response = await api.get('/projects');
        return response.data;
    },

    async getInternalProject(): Promise<Project> {
        const response = await api.get('/projects/internal');
        return response.data;
    }
};
