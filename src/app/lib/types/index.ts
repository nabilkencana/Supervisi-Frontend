import { Assessment } from './assessment';
import { Supervisor } from './supervisor';
import { Teacher } from './teacher';

// Export all types
export * from './auth';
export * from './teacher';
export * from './supervisor';
export * from './supervision';
export * from './assessment';
export * from './schedule';
export * from './report';
export * from './api';

// Common Enums
export const UserRole = {
    ADMIN: 'ADMIN',
    SUPERVISOR: 'SUPERVISOR',
    TEACHER: 'TEACHER',
} as const;

export const SupervisionType = {
    OFFLINE: 'OFFLINE',
    ONLINE: 'ONLINE',
    HYBRID: 'HYBRID',
} as const;

export const SupervisionStatus = {
    PENDING: 'PENDING',
    COMPLETED: 'COMPLETED',
    RESCHEDULED: 'RESCHEDULED',
    CANCELLED: 'CANCELLED',
} as const;

export const ScheduleType = {
    CLASS_OBSERVATION: 'CLASS_OBSERVATION',
    MEETING: 'MEETING',
    WORKSHOP: 'WORKSHOP',
    EVALUATION: 'EVALUATION',
} as const;

export const ScheduleStatus = {
    SCHEDULED: 'SCHEDULED',
    IN_PROGRESS: 'IN_PROGRESS',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED',
    RESCHEDULED: 'RESCHEDULED',
} as const;

export const ReportStatus = {
    DRAFT: 'DRAFT',
    PUBLISHED: 'PUBLISHED',
    ARCHIVED: 'ARCHIVED',
} as const;

// Update User interface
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

    // Optional relations
    supervisor?: Supervisor;
    teacher?: Teacher;
}

// Add UserStats interface
export interface UserStats {
    total: number;
    byRole: {
        ADMIN: number;
        SUPERVISOR: number;
        TEACHER: number;
    };
    active: number;
    inactive: number;
}

// Add CreateUserRequest interface
export interface CreateUserRequest {
    email: string;
    name: string;
    password: string;
    role: 'ADMIN' | 'SUPERVISOR' | 'TEACHER';
    phone?: string;
}

// Add UpdateUserRequest interface
export interface UpdateUserRequest {
    email?: string;
    name?: string;
    password?: string;
    phone?: string;
    isActive?: boolean;
}

// Add ChangePasswordRequest interface
export interface ChangePasswordRequest {
    oldPassword: string;
    newPassword: string;
}

// Type Guards
export function isUser(obj: any): obj is User {
    return obj && typeof obj.id === 'string' && typeof obj.email === 'string';
}

export function isTeacher(obj: any): obj is Teacher {
    return obj && typeof obj.nip === 'string' && typeof obj.subject === 'string';
}

export function isSupervisor(obj: any): obj is Supervisor {
    return obj && typeof obj.nip === 'string';
}

export function isAssessment(obj: any): obj is Assessment {
    return obj && typeof obj.aspectName === 'string' && typeof obj.score === 'number';
}



// Utility Types
export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredBy<T, K extends keyof T> = Omit<T, K> & Required<Pick<T, K>>;