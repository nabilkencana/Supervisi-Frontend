import axiosClient from './axios-client';
import { LoginRequest, LoginResponse, RegisterRequest, User, ApiResponse } from '../types';

export const authApi = {
    login: async (credentials: LoginRequest): Promise<LoginResponse> => {
        try {
            const response = await axiosClient.post<any>('/auth/login', credentials);

            if (response && 'statusCode' in response && 'data' in response) {
                return response.data;
            }

            if (response && 'access_token' in response) {
                return response as LoginResponse;
            }

            throw new Error('Invalid response structure from server');
        } catch (error: any) {
            console.error('Login API Error Details:', {
                error,
                response: error.response?.data,
                status: error.response?.status,
                config: error.config
            });

            // Format error message
            let errorMessage = 'Login gagal. Silakan coba lagi.';

            if (error.response?.data) {
                const data = error.response.data;

                if (data.message) {
                    errorMessage = data.message;
                } else if (data.error) {
                    errorMessage = data.error;
                } else if (error.response.status === 401) {
                    errorMessage = 'Email atau password salah';
                }
            } else if (error.request) {
                errorMessage = 'Tidak dapat terhubung ke server. Periksa koneksi internet.';
            }

            throw new Error(errorMessage);
        }
    },

    register: async (userData: RegisterRequest): Promise<User> => {
        try {
            const response = await axiosClient.post<any>('/auth/register', userData);

            if (response && 'statusCode' in response && 'data' in response) {
                return response.data;
            }

            return response;
        } catch (error: any) {
            console.error('Register API Error:', error);
            throw new Error(error.response?.data?.message || 'Registrasi gagal');
        }
    },

    getProfile: async (): Promise<User> => {
        try {
            const response = await axiosClient.get<any>('/auth/profile');

            if (response && 'statusCode' in response && 'data' in response) {
                return response.data;
            }

            return response;
        } catch (error: any) {
            console.error('Get Profile API Error:', error);
            throw error;
        }
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('auth-storage');
    },
};