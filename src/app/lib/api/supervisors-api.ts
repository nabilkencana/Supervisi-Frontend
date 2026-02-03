import axiosClient from './axios-client';
import { Supervisor, ApiResponse, PaginatedResponse } from '../types';

export const supervisorsApi = {
    getAll: async (
        skip = 0,
        take = 10,
        search = ''
    ): Promise<PaginatedResponse<Supervisor>> => {
        const params = new URLSearchParams({
            skip: skip.toString(),
            take: take.toString(),
            ...(search && { search }),
        });

        const response = await axiosClient.get<ApiResponse<PaginatedResponse<Supervisor>>>(
            `/supervisors?${params}`
        );
        return response.data.data;
    },

    getById: async (id: string): Promise<Supervisor> => {
        const response = await axiosClient.get<ApiResponse<Supervisor>>(`/supervisors/${id}`);
        return response.data.data;
    },

    getAssignedTeachers: async (supervisorId: string): Promise<any[]> => {
        const response = await axiosClient.get<ApiResponse<any[]>>(
            `/supervisors/${supervisorId}/teachers`
        );
        return response.data.data;
    },

    create: async (supervisorData: Omit<Supervisor, 'id' | 'createdAt' | 'updatedAt'>): Promise<Supervisor> => {
        const response = await axiosClient.post<ApiResponse<Supervisor>>('/supervisors', supervisorData);
        return response.data.data;
    },

    update: async (id: string, supervisorData: Partial<Supervisor>): Promise<Supervisor> => {
        const response = await axiosClient.patch<ApiResponse<Supervisor>>(`/supervisors/${id}`, supervisorData);
        return response.data.data;
    },

    assignTeachers: async (supervisorId: string, teacherIds: string[]): Promise<Supervisor> => {
        const response = await axiosClient.put<ApiResponse<Supervisor>>(
            `/supervisors/${supervisorId}/assign-teachers`,
            { teacherIds }
        );
        return response.data.data;
    },

    delete: async (id: string): Promise<void> => {
        await axiosClient.delete(`/supervisors/${id}`);
    },
};