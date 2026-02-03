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
        try {
            const params = new URLSearchParams({
                skip: skip.toString(),
                take: take.toString(),
            });

            if (filters?.teacherId) params.append('teacherId', filters.teacherId);
            if (filters?.supervisorId) params.append('supervisorId', filters.supervisorId);
            if (filters?.startDate) params.append('startDate', filters.startDate);
            if (filters?.endDate) params.append('endDate', filters.endDate);

            const response = await axiosClient.get<any>(`/assessments?${params}`);

            // Debug
            console.log('Assessments getAll response:', response);

            // Handle semua kemungkinan struktur
            let data = [];
            let total = 0;

            if (response?.data) {
                // Kasus 1: Data langsung berupa array
                if (Array.isArray(response.data)) {
                    data = response.data;
                    total = response.data.length;
                }
                // Kasus 2: Data dalam property 'data'
                else if (response.data.data && Array.isArray(response.data.data)) {
                    data = response.data.data;
                    total = response.data.total || response.data.data.length || 0;
                }
                // Kasus 3: Data dalam nested structure
                else if (response.data.response && Array.isArray(response.data.response)) {
                    data = response.data.response;
                    total = response.data.total || response.data.response.length || 0;
                }
            }

            return {
                data,
                total,
                skip,
                take
            };
        } catch (error) {
            console.error('Error fetching assessments:', error);
            return {
                data: [],
                total: 0,
                skip,
                take
            };
        }
    },

    getById: async (id: string): Promise<Assessment> => {
        const response = await axiosClient.get<ApiResponse<Assessment>>(`/assessments/${id}`);
        return response.data.data;
    },

    getBySupervision: async (supervisionId: string): Promise<Assessment[]> => {
        const response = await axiosClient.get<ApiResponse<Assessment[]>>(
            `/assessments/supervision/${supervisionId}`
        );
        return response.data.data;
    },

    getTeacherSummary: async (teacherId: string) => {
        try {
            console.log(`Fetching summary for teacher: ${teacherId}`);

            const response = await axiosClient.get<any>(`/assessments/teacher/${teacherId}/summary`);

            // Debug response structure
            console.log('Summary response:', response);

            // Handle berbagai kemungkinan struktur response
            if (response && response.data) {
                // Kasus 1: Response langsung dari backend {statusCode, message, data}
                if (response.data.data) {
                    return response.data.data;
                }
                // Kasus 2: Response sudah berupa data langsung
                return response.data;
            }

            throw new Error('No summary data available');

        } catch (error: any) {
            console.error(`Error fetching teacher summary for ${teacherId}:`, error);

            // Jika endpoint tidak ada, hitung manual
            if (error.response?.status === 404) {
                console.log('Summary endpoint not found, calculating manually...');

                try {
                    // Ambil semua assessments
                    const assessmentsRes = await assessmentsApi.getAll(0, 1000, { teacherId });
                    const assessments = assessmentsRes.data || [];

                    console.log(`Found ${assessments.length} assessments for manual calculation`);

                    if (assessments.length === 0) {
                        return {
                            averageScore: 0,
                            totalAssessments: 0,
                            aspectSummary: {}
                        };
                    }

                    // Hitung skor rata-rata
                    const validAssessments = assessments.filter(a => a.score != null);
                    const totalScore = validAssessments.reduce((sum, item) =>
                        sum + (item.score || 0), 0
                    );
                    const averageScore = validAssessments.length > 0
                        ? totalScore / validAssessments.length
                        : 0;

                    // Group by aspect
                    const aspectSummary: Record<string, { average: number, count: number }> = {};
                    validAssessments.forEach((item: any) => {
                        const aspect = item.aspect?.name || item.aspectName || 'General';
                        if (!aspectSummary[aspect]) {
                            aspectSummary[aspect] = { average: 0, count: 0 };
                        }
                        aspectSummary[aspect].average += item.score || 0;
                        aspectSummary[aspect].count += 1;
                    });

                    // Hitung rata-rata per aspect
                    Object.keys(aspectSummary).forEach(aspect => {
                        aspectSummary[aspect].average =
                            aspectSummary[aspect].average / aspectSummary[aspect].count;
                    });

                    return {
                        averageScore: Math.round(averageScore * 100) / 100, // 2 decimal places
                        totalAssessments: assessments.length,
                        aspectSummary
                    };

                } catch (calcError) {
                    console.error('Error calculating summary manually:', calcError);
                    // Return default value
                    return {
                        averageScore: 0,
                        totalAssessments: 0,
                        aspectSummary: {}
                    };
                }
            }

            // Untuk error selain 404, return default
            return {
                averageScore: 0,
                totalAssessments: 0,
                aspectSummary: {}
            };
        }
    },

    create: async (assessmentData: Omit<Assessment, 'id' | 'createdAt'>): Promise<Assessment> => {
        const response = await axiosClient.post<ApiResponse<Assessment>>('/assessments', assessmentData);
        return response.data.data;
    },

    createMultiple: async (assessments: Omit<Assessment, 'id' | 'createdAt'>[]): Promise<any[]> => {
        const response = await axiosClient.post<ApiResponse<any[]>>('/assessments/multiple', {
            assessments,
        });
        return response.data.data;
    },

    update: async (id: string, assessmentData: Partial<Assessment>): Promise<Assessment> => {
        const response = await axiosClient.patch<ApiResponse<Assessment>>(`/assessments/${id}`, assessmentData);
        return response.data.data;
    },

    delete: async (id: string): Promise<void> => {
        await axiosClient.delete(`/assessments/${id}`);
    },
}; 