import axiosClient from './axios-client';
import { LoginRequest, LoginResponse, RegisterRequest, User, ApiResponse } from '../types';

export const authApi = {
    login: async (credentials: LoginRequest): Promise<LoginResponse> => {
        try {
            console.log('Login attempt with:', credentials);

            // Coba dengan debug untuk melihat struktur response
            const response = await axiosClient.post<any>('/auth/login', credentials);
            console.log('Raw login response:', response);

            // DEBUG: Log struktur response
            console.log('Response structure:', {
                hasData: !!response.data,
                dataKeys: response.data ? Object.keys(response.data) : [],
                isApiResponse: response.data && 'statusCode' in response.data,
                hasAccessToken: response.data && 'access_token' in response.data,
                hasUser: response.data && 'user' in response.data
            });

            // Kemungkinan 1: Response langsung adalah ApiResponse<LoginResponse>
            if (response.data && 'statusCode' in response.data) {
                // Ini adalah ApiResponse
                if (response.data.data && response.data.data.access_token) {
                    console.log('Structure: ApiResponse<LoginResponse>');
                    return response.data.data;
                } else if (response.data.access_token) {
                    console.log('Structure: ApiResponse dengan access_token langsung');
                    return {
                        access_token: response.data.access_token,
                        user: response.data.user
                    };
                }
            }

            // Kemungkinan 2: Response langsung adalah LoginResponse
            if (response.data && 'access_token' in response.data) {
                console.log('Structure: LoginResponse langsung');
                return response.data;
            }

            // Kemungkinan 3: Response adalah data langsung tanpa wrapper
            if (response.data && response.data.access_token) {
                console.log('Structure: Data langsung (no wrapper)');
                return response.data;
            }

            // Jika tidak ada yang cocok, throw error
            console.error('Unknown response structure:', response);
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

            // Handle berbagai struktur
            if (response.data && 'statusCode' in response.data) {
                // ApiResponse
                if (response.data.data) {
                    return response.data.data;
                }
                return response.data;
            }

            if (response.data && 'id' in response.data) {
                return response.data;
            }

            return response.data;
        } catch (error: any) {
            console.error('Register API Error:', error);
            throw new Error(error.response?.data?.message || 'Registrasi gagal');
        }
    },

    getProfile: async (): Promise<User> => {
        try {
            const response = await axiosClient.get<any>('/auth/profile');

            // Handle berbagai struktur
            if (response.data && 'statusCode' in response.data) {
                if (response.data.data) {
                    return response.data.data;
                }
                return response.data;
            }

            if (response.data && 'id' in response.data) {
                return response.data;
            }

            return response.data;
        } catch (error: any) {
            console.error('Get Profile API Error:', error);

            // Clear storage jika unauthorized
            if (error.response?.status === 401) {
                localStorage.removeItem('access_token');
                localStorage.removeItem('user');
            }

            throw error;
        }
    },

    logout: () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
    },
};