export interface User {
    id: string;
    email: string;
    name: string;
    role: 'ADMIN' | 'SUPERVISOR' | 'TEACHER';
    phone?: string;
    profileImage?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    access_token: string;
    user: User;
}

export interface RegisterRequest {
    email: string;
    name: string;
    password: string;
    role: 'ADMIN' | 'SUPERVISOR' | 'TEACHER';
    phone?: string;
}

export interface AuthResponse {
    statusCode: number;
    message: string;
    data: {
        access_token: string;
        user: User;
    };
}

export interface ProfileUpdateRequest {
    name?: string;
    phone?: string;
    profileImage?: string;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}