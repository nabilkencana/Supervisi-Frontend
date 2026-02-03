import { User } from './auth';

export interface Teacher {
    id: string;
    userId: string;
    nip: string;
    subject: string;
    classroom?: string;
    createdAt: string;
    updatedAt: string;
    user?: User;
    assignedSupervisors?: any[];
    supervisions?: any[];
    assessments?: any[];
    schedules?: any[];
}

export interface CreateTeacherRequest {
    userId: string;
    nip: string;
    subject: string;
    classroom?: string;
}

export interface UpdateTeacherRequest {
    nip?: string;
    subject?: string;
    classroom?: string;
}

export interface TeacherWithStats extends Teacher {
    stats?: {
        totalSupervisions: number;
        totalAssessments: number;
        averageScore: number;
        totalSchedules: number;
        pendingSupervisions: number;
    };
}

export interface TeacherListResponse {
    data: Teacher[];
    total: number;
    skip: number;
    take: number;
}