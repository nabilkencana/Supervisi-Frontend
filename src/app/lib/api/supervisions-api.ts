import axiosClient from './axios-client';
import { Supervision, ApiResponse, PaginatedResponse } from '../types';

export const supervisionsApi = {
    getAll: async (
        skip = 0,
        take = 10,
        filters?: {
            supervisorId?: string;
            teacherId?: string;
            status?: string;
            startDate?: string;
            endDate?: string;
        }
    ): Promise<PaginatedResponse<Supervision>> => {
        const params = new URLSearchParams({
            skip: skip.toString(),
            take: take.toString(),
            ...(filters?.supervisorId && { supervisorId: filters.supervisorId }),
            ...(filters?.teacherId && { teacherId: filters.teacherId }),
            ...(filters?.status && { status: filters.status }),
            ...(filters?.startDate && { startDate: filters.startDate }),
            ...(filters?.endDate && { endDate: filters.endDate }),
        });

        const response = await axiosClient.get<ApiResponse<PaginatedResponse<Supervision>>>(
            `/supervisions?${params}`
        );
        return response.data.data;
    },

    getById: async (id: string): Promise<Supervision> => {
        const response = await axiosClient.get<ApiResponse<Supervision>>(`/supervisions/${id}`);
        return response.data.data;
    },

    create: async (supervisionData: Omit<Supervision, 'id' | 'createdAt' | 'updatedAt'>): Promise<Supervision> => {
        const response = await axiosClient.post<ApiResponse<Supervision>>('/supervisions', supervisionData);
        return response.data.data;
    },

    update: async (id: string, supervisionData: Partial<Supervision>): Promise<Supervision> => {
        const response = await axiosClient.patch<ApiResponse<Supervision>>(`/supervisions/${id}`, supervisionData);
        return response.data.data;
    },

    updateStatus: async (id: string, status: string): Promise<Supervision> => {
        const response = await axiosClient.put<ApiResponse<Supervision>>(`/supervisions/${id}/status/${status}`);
        return response.data.data;
    },

    delete: async (id: string): Promise<void> => {
        await axiosClient.delete(`/supervisions/${id}`);
    },

    getStats: async (supervisorId?: string, teacherId?: string) => {
        const params = new URLSearchParams();
        if (supervisorId) params.append('supervisorId', supervisorId);
        if (teacherId) params.append('teacherId', teacherId);

        const response = await axiosClient.get<ApiResponse<any>>(`/supervisions/stats?${params}`);
        return response.data.data;
    },
};