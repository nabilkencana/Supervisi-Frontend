import axiosClient from './axios-client';
import { User, ApiResponse, PaginatedResponse } from '../types';

export interface CreateUserRequest {
    email: string;
    name: string;
    password: string;
    role: 'ADMIN' | 'SUPERVISOR' | 'TEACHER';
    phone?: string;
}

export interface UpdateUserRequest {
    email?: string;
    name?: string;
    password?: string;
    phone?: string;
    isActive?: boolean;
}

export interface SearchUsersParams {
    q?: string;
    role?: string;
    skip?: number;
    take?: number;
    isActive?: boolean;
}

export const usersApi = {
    // Get all users (admin only)
    getAll: async (skip = 0, take = 10, params?: SearchUsersParams): Promise<PaginatedResponse<User>> => {
        const queryParams = new URLSearchParams({
            skip: skip.toString(),
            take: take.toString(),
            ...(params?.q && { q: params.q }),
            ...(params?.role && { role: params.role }),
            ...(params?.isActive !== undefined && { isActive: params.isActive.toString() }),
        });

        const response = await axiosClient.get<ApiResponse<PaginatedResponse<User>>>(
            `/users?${queryParams}`
        );
        return response.data;
    },

    // Get user by ID
    getById: async (id: string): Promise<User> => {
        const response = await axiosClient.get<ApiResponse<User>>(`/users/${id}`);
        return response.data;
    },

    // Create new user
    create: async (userData: CreateUserRequest): Promise<User> => {
        const response = await axiosClient.post<ApiResponse<User>>('/users', userData);
        return response.data;
    },

    // Update user
    update: async (id: string, userData: UpdateUserRequest): Promise<User> => {
        const response = await axiosClient.patch<ApiResponse<User>>(`/users/${id}`, userData);
        return response.data;
    },

    // Delete user (soft delete - set isActive to false)
    delete: async (id: string): Promise<void> => {
        await axiosClient.delete(`/users/${id}`);
    },

    // Search users
    search: async (query: string, role?: string): Promise<User[]> => {
        const params = new URLSearchParams();
        if (query) params.append('q', query);
        if (role) params.append('role', role);

        try {
            const response = await axiosClient.get<ApiResponse<User[]>>(
                `/users/search?${params}`
            );
            return response.data;
        } catch (error) {
            console.error('Error searching users:', error);
            return [];
        }
    },

    // Get users by role
    getByRole: async (role: 'ADMIN' | 'SUPERVISOR' | 'TEACHER', skip = 0, take = 10): Promise<PaginatedResponse<User>> => {
        const response = await axiosClient.get<ApiResponse<PaginatedResponse<User>>>(
            `/users/role/${role}?skip=${skip}&take=${take}`
        );
        return response.data;
    },

    // Get active users
    getActiveUsers: async (skip = 0, take = 10): Promise<PaginatedResponse<User>> => {
        const response = await axiosClient.get<ApiResponse<PaginatedResponse<User>>>(
            `/users/active?skip=${skip}&take=${take}`
        );
        return response.data;
    },

    // Toggle user active status
    toggleActive: async (id: string, isActive: boolean): Promise<User> => {
        const response = await axiosClient.patch<ApiResponse<User>>(`/users/${id}/toggle-active`, { isActive });
        return response.data;
    },

    // Change user password
    changePassword: async (id: string, oldPassword: string, newPassword: string): Promise<void> => {
        await axiosClient.post(`/users/${id}/change-password`, { oldPassword, newPassword });
    },

    // Get user profile (current user)
    getProfile: async (): Promise<User> => {
        const response = await axiosClient.get<ApiResponse<User>>('/users/profile');
        return response.data;
    },

    // Update user profile (current user)
    updateProfile: async (userData: UpdateUserRequest): Promise<User> => {
        const response = await axiosClient.patch<ApiResponse<User>>('/users/profile', userData);
        return response.data;
    },

    // Check if email exists
    checkEmailExists: async (email: string): Promise<boolean> => {
        try {
            const response = await axiosClient.get<ApiResponse<{ exists: boolean }>>(
                `/users/check-email?email=${encodeURIComponent(email)}`
            );
            return response.data.exists;
        } catch (error) {
            console.error('Error checking email:', error);
            return false;
        }
    },

    // Get user statistics
    getStats: async (): Promise<{
        total: number;
        byRole: { [key: string]: number };
        active: number;
        inactive: number;
    }> => {
        const response = await axiosClient.get<ApiResponse<any>>('/users/stats');
        return response.data;
    },

    // Bulk create users (for admin)
    bulkCreate: async (users: CreateUserRequest[]): Promise<User[]> => {
        const response = await axiosClient.post<ApiResponse<User[]>>('/users/bulk', { users });
        return response.data;
    },

    // Export users to CSV
    exportToCSV: async (): Promise<Blob> => {
        const response = await axiosClient.get('/users/export/csv', {
            responseType: 'blob',
        });
        return response.data;
    },
};