import axiosClient from './axios-client';
import { Schedule, ApiResponse, PaginatedResponse } from '../types';

export const schedulesApi = {
    getAll: async (
        skip = 0,
        take = 10,
        filters?: {
            supervisorId?: string;
            teacherId?: string;
            type?: string;
            status?: string;
            startDate?: string;
            endDate?: string;
        }
    ): Promise<PaginatedResponse<Schedule>> => {
        const params = new URLSearchParams({
            skip: skip.toString(),
            take: take.toString(),
            ...(filters?.supervisorId && { supervisorId: filters.supervisorId }),
            ...(filters?.teacherId && { teacherId: filters.teacherId }),
            ...(filters?.type && { type: filters.type }),
            ...(filters?.status && { status: filters.status }),
            ...(filters?.startDate && { startDate: filters.startDate }),
            ...(filters?.endDate && { endDate: filters.endDate }),
        });

        const response = await axiosClient.get<ApiResponse<PaginatedResponse<Schedule>>>(
            `/schedules?${params}`
        );
        return response.data.data;
    },

    getById: async (id: string): Promise<Schedule> => {
        const response = await axiosClient.get<ApiResponse<Schedule>>(`/schedules/${id}`);
        return response.data.data;
    },

    getUpcomingSchedules: async (userId: string, userRole: string, days = 7): Promise<Schedule[]> => {
        const response = await axiosClient.get<ApiResponse<Schedule[]>>(
            `/schedules/upcoming?days=${days}`,
            {
                headers: {
                    'X-User-ID': userId,
                    'X-User-Role': userRole,
                },
            }
        );
        return response.data.data;
    },

    getCalendarEvents: async (
        userId: string,
        userRole: string,
        startDate: Date,
        endDate: Date
    ): Promise<any[]> => {
        const params = new URLSearchParams({
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
        });

        const response = await axiosClient.get<ApiResponse<any[]>>(
            `/schedules/calendar?${params}`,
            {
                headers: {
                    'X-User-ID': userId,
                    'X-User-Role': userRole,
                },
            }
        );
        return response.data.data;
    },

    create: async (scheduleData: Omit<Schedule, 'id' | 'createdAt' | 'updatedAt'>): Promise<Schedule> => {
        const response = await axiosClient.post<ApiResponse<Schedule>>('/schedules', scheduleData);
        return response.data.data;
    },

    update: async (id: string, scheduleData: Partial<Schedule>): Promise<Schedule> => {
        const response = await axiosClient.patch<ApiResponse<Schedule>>(`/schedules/${id}`, scheduleData);
        return response.data.data;
    },

    updateStatus: async (id: string, data: { status: string; notes?: string }): Promise<Schedule> => {
        const response = await axiosClient.put<ApiResponse<Schedule>>(`/schedules/${id}/status`, data);
        return response.data.data;
    },

    delete: async (id: string): Promise<void> => {
        await axiosClient.delete(`/schedules/${id}`);
    },
};