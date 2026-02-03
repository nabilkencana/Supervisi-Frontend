import axiosClient from './axios-client';
import { Report, ApiResponse, PaginatedResponse } from '../types';

export const reportsApi = {
    getAll: async (
        skip = 0,
        take = 10,
        filters?: {
            supervisorId?: string;
            teacherId?: string;
            period?: string;
            status?: string;
        }
    ): Promise<PaginatedResponse<Report>> => {
        const params = new URLSearchParams({
            skip: skip.toString(),
            take: take.toString(),
            ...(filters?.supervisorId && { supervisorId: filters.supervisorId }),
            ...(filters?.teacherId && { teacherId: filters.teacherId }),
            ...(filters?.period && { period: filters.period }),
            ...(filters?.status && { status: filters.status }),
        });

        const response = await axiosClient.get<ApiResponse<PaginatedResponse<Report>>>(
            `/reports?${params}`
        );
        return response.data.data;
    },

    getById: async (id: string): Promise<Report> => {
        const response = await axiosClient.get<ApiResponse<Report>>(`/reports/${id}`);
        return response.data.data;
    },

    getByTeacher: async (teacherId: string): Promise<Report[]> => {
        const response = await axiosClient.get<ApiResponse<Report[]>>(
            `/reports/teacher/${teacherId}`
        );
        return response.data.data;
    },

    getStats: async (supervisorId?: string): Promise<any> => {
        const params = new URLSearchParams();
        if (supervisorId) params.append('supervisorId', supervisorId);

        const response = await axiosClient.get<ApiResponse<any>>(`/reports/stats?${params}`);
        return response.data.data;
    },

    create: async (reportData: Omit<Report, 'id' | 'generatedAt' | 'createdAt' | 'updatedAt'>): Promise<Report> => {
        const response = await axiosClient.post<ApiResponse<Report>>('/reports', reportData);
        return response.data.data;
    },

    generate: async (data: { teacherId: string; period: string; title: string }): Promise<Report> => {
        const response = await axiosClient.post<ApiResponse<Report>>('/reports/generate', data);
        return response.data.data;
    },

    update: async (id: string, reportData: Partial<Report>): Promise<Report> => {
        const response = await axiosClient.patch<ApiResponse<Report>>(`/reports/${id}`, reportData);
        return response.data.data;
    },

    updateStatus: async (id: string, status: string): Promise<Report> => {
        const response = await axiosClient.put<ApiResponse<Report>>(`/reports/${id}/status/${status}`);
        return response.data.data;
    },

    delete: async (id: string): Promise<void> => {
        await axiosClient.delete(`/reports/${id}`);
    },
};