import { Teacher } from './teacher';
import { Supervisor } from './supervisor';

export type SupervisionType = 'OFFLINE' | 'ONLINE' | 'HYBRID';
export type SupervisionStatus = 'PENDING' | 'COMPLETED' | 'RESCHEDULED' | 'CANCELLED';

export interface Supervision {
    id: string;
    supervisorId: string;
    teacherId: string;
    type: SupervisionType;
    date: string;
    notes?: string;
    status: SupervisionStatus;
    createdAt: string;
    updatedAt: string;
    supervisor?: Supervisor;
    teacher?: Teacher;
    assessments?: any[];
}

export interface CreateSupervisionRequest {
    supervisorId: string;
    teacherId: string;
    type: SupervisionType;
    date: string;
    notes?: string;
    status?: SupervisionStatus;
}

export interface UpdateSupervisionRequest {
    type?: SupervisionType;
    date?: string;
    notes?: string;
    status?: SupervisionStatus;
}

export interface SupervisionStats {
    total: number;
    byStatus: {
        PENDING: number;
        COMPLETED: number;
        RESCHEDULED: number;
        CANCELLED: number;
    };
    byType: {
        OFFLINE: number;
        ONLINE: number;
        HYBRID: number;
    };
    byMonth: Record<string, number>;
}

export interface SupervisionFilters {
    supervisorId?: string;
    teacherId?: string;
    status?: string;
    type?: string;
    startDate?: string;
    endDate?: string;
    skip?: number;
    take?: number;
}