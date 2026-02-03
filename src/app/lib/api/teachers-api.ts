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

        console.log('TEACHERS RAW:', response);
        return response.data.data;
    },

    // METHOD BARU: Get teacher profile sendiri
    getMyProfile: async (): Promise<Teacher> => {
        try {
            console.log('Fetching my teacher profile...');
            const response = await axiosClient.get<any>('/teachers/me');

            console.log('Teachers getMyProfile response:', response);

            // Backend bisa mengembalikan data langsung atau dalam response.data
            return response.data.data || response.data;
        } catch (error) {
            console.error('Error fetching my teacher profile:', error);
            throw error;
        }
    },

    getById: async (id: string): Promise<Teacher> => {
        const response = await axiosClient.get<ApiResponse<Teacher>>(`/teachers/${id}`);
        return response.data.data;
    },

    create: async (teacherData: CreateTeacherRequest): Promise<Teacher> => {
        const response = await axiosClient.post<ApiResponse<Teacher>>('/teachers', teacherData);
        return response.data.data;
    },

    update: async (id: string, teacherData: Partial<CreateTeacherRequest>): Promise<Teacher> => {
        const response = await axiosClient.patch<ApiResponse<Teacher>>(`/teachers/${id}`, teacherData);
        return response.data.data;
    },

    delete: async (id: string): Promise<void> => {
        await axiosClient.delete(`/teachers/${id}`);
    },
};