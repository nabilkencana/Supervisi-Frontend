import axiosClient from './axios-client';
import { Assessment, ApiResponse, PaginatedResponse } from '../types';

export const assessmentsApi = {
    getAll: async (
        skip = 0,
        take = 10,
        filters?: {
            teacherId?: string;
            supervisorId?: string;
            startDate?: string;
            endDate?: string;
        }
    ): Promise<PaginatedResponse<Assessment>> => {
        const params = new URLSearchParams({
            skip: skip.toString(),
            take: take.toString(),
        });

        if (filters?.teacherId) params.append('teacherId', filters.teacherId);
        if (filters?.supervisorId) params.append('supervisorId', filters.supervisorId);
        if (filters?.startDate) params.append('startDate', filters.startDate);
        if (filters?.endDate) params.append('endDate', filters.endDate);

        const response = await axiosClient.get<ApiResponse<PaginatedResponse<Assessment>>>(`/assessments?${params}`);

        if (response && response.data) {
            return response.data;
        }

        return {
            data: [],
            total: 0,
            skip,
            take
        };
    },

    getById: async (id: string): Promise<Assessment> => {
        const response = await axiosClient.get<ApiResponse<Assessment>>(`/assessments/${id}`);
        return response.data;
    },

    getBySupervision: async (supervisionId: string): Promise<Assessment[]> => {
        const response = await axiosClient.get<ApiResponse<Assessment[]>>(
            `/assessments/supervision/${supervisionId}`
        );
        return response.data;
    },

    getTeacherSummary: async (teacherId: string) => {
        try {
            const response = await axiosClient.get<any>(`/assessments/teacher/${teacherId}/summary`);

            if (response && response.data) {
                return response.data;
            } else if (response) {
                return response;
            }

            throw new Error('No summary data available');

        } catch (error: any) {
            console.error(`Error fetching teacher summary for ${teacherId}:`, error);

            if (error.response?.status === 404) {
                try {
                    const assessmentsRes = await assessmentsApi.getAll(0, 1000, { teacherId });
                    const assessments = assessmentsRes.data || [];

                    if (assessments.length === 0) {
                        return {
                            averageScore: 0,
                            totalAssessments: 0,
                            aspectSummary: {}
                        };
                    }

                    const validAssessments = assessments.filter(a => a.score != null);
                    const totalScore = validAssessments.reduce((sum, item) =>
                        sum + (item.score || 0), 0
                    );
                    const averageScore = validAssessments.length > 0
                        ? totalScore / validAssessments.length
                        : 0;

                    const aspectSummary: Record<string, { average: number, count: number }> = {};
                    validAssessments.forEach((item: any) => {
                        const aspect = item.aspect?.name || item.aspectName || 'General';
                        if (!aspectSummary[aspect]) {
                            aspectSummary[aspect] = { average: 0, count: 0 };
                        }
                        aspectSummary[aspect].average += item.score || 0;
                        aspectSummary[aspect].count += 1;
                    });

                    Object.keys(aspectSummary).forEach(aspect => {
                        aspectSummary[aspect].average =
                            aspectSummary[aspect].average / aspectSummary[aspect].count;
                    });

                    return {
                        averageScore: Math.round(averageScore * 100) / 100,
                        totalAssessments: assessments.length,
                        aspectSummary
                    };

                } catch (calcError) {
                    return {
                        averageScore: 0,
                        totalAssessments: 0,
                        aspectSummary: {}
                    };
                }
            }

            return {
                averageScore: 0,
                totalAssessments: 0,
                aspectSummary: {}
            };
        }
    },

    create: async (assessmentData: Omit<Assessment, 'id' | 'createdAt'>): Promise<Assessment> => {
        const response = await axiosClient.post<ApiResponse<Assessment>>('/assessments', assessmentData);
        return response.data;
    },

    createMultiple: async (assessments: Omit<Assessment, 'id' | 'createdAt'>[]): Promise<any[]> => {
        const response = await axiosClient.post<ApiResponse<any[]>>('/assessments/multiple', {
            assessments,
        });
        return response.data;
    },

    update: async (id: string, assessmentData: Partial<Assessment>): Promise<Assessment> => {
        const response = await axiosClient.patch<ApiResponse<Assessment>>(`/assessments/${id}`, assessmentData);
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await axiosClient.delete(`/assessments/${id}`);
    },
};