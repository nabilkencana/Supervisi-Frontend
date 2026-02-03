import axiosClient from './axios-client';
import { Teacher, CreateTeacherRequest, PaginatedResponse, ApiResponse } from '../types';

export const teachersApi = {
    getAll: async (
        skip = 0,
        take = 10,
        search = ''
    ): Promise<PaginatedResponse<Teacher>> => {
        const response = await axiosClient.get<ApiResponse<PaginatedResponse<Teacher>>>(
            `/teachers?skip=${skip}&take=${take}&search=${search}`
        );
        return response.data;
    },

    // METHOD BARU: Get teacher profile sendiri
    getMyProfile: async (): Promise<Teacher> => {
        try {
            const response = await axiosClient.get<any>('/teachers/me');
            return response.data || response;
        } catch (error) {
            console.error('Error fetching my teacher profile:', error);
            throw error;
        }
    },

    getById: async (id: string): Promise<Teacher> => {
        const response = await axiosClient.get<ApiResponse<Teacher>>(`/teachers/${id}`);
        return response.data;
    },

    create: async (teacherData: CreateTeacherRequest): Promise<Teacher> => {
        const response = await axiosClient.post<ApiResponse<Teacher>>('/teachers', teacherData);
        return response.data;
    },

    update: async (id: string, teacherData: Partial<CreateTeacherRequest>): Promise<Teacher> => {
        const response = await axiosClient.patch<ApiResponse<Teacher>>(`/teachers/${id}`, teacherData);
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await axiosClient.delete(`/teachers/${id}`);
    },
};