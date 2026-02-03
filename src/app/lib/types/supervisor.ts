import { User } from './auth';

export interface Supervisor {
    id: string;
    userId: string;
    nip: string;
    specialization?: string;
    createdAt: string;
    updatedAt: string;
    user?: User;
    assignedTeachers?: any[];
    supervisions?: any[];
    schedules?: any[];
    reports?: any[];
}

export interface CreateSupervisorRequest {
    userId: string;
    nip: string;
    specialization?: string;
}

export interface UpdateSupervisorRequest {
    nip?: string;
    specialization?: string;
}

export interface AssignTeachersRequest {
    teacherIds: string[];
}

export interface SupervisorWithStats extends Supervisor {
    stats?: {
        totalTeachers: number;
        totalSupervisions: number;
        totalReports: number;
        completedSupervisions: number;
        pendingSupervisions: number;
    };
}