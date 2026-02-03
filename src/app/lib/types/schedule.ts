import { Teacher } from './teacher';
import { Supervisor } from './supervisor';

export type ScheduleType = 'CLASS_OBSERVATION' | 'MEETING' | 'WORKSHOP' | 'EVALUATION';
export type ScheduleStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED';

export interface Schedule {
    id: string;
    supervisorId: string;
    teacherId: string;
    scheduledDate: string;
    type: ScheduleType;
    location?: string;
    description?: string;
    status: ScheduleStatus;
    createdAt: string;
    updatedAt: string;
    supervisor?: Supervisor;
    teacher?: Teacher;
}

export interface CreateScheduleRequest {
    supervisorId: string;
    teacherId: string;
    scheduledDate: string;
    type: ScheduleType;
    location?: string;
    description?: string;
    status?: ScheduleStatus;
}

export interface UpdateScheduleRequest {
    scheduledDate?: string;
    type?: ScheduleType;
    location?: string;
    description?: string;
    status?: ScheduleStatus;
}

export interface UpdateScheduleStatusRequest {
    status: ScheduleStatus;
    notes?: string;
}

export interface ScheduleFilters {
    supervisorId?: string;
    teacherId?: string;
    type?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    skip?: number;
    take?: number;
}

export interface ScheduleStats {
    total: number;
    byStatus: {
        SCHEDULED: number;
        IN_PROGRESS: number;
        COMPLETED: number;
        CANCELLED: number;
        RESCHEDULED: number;
    };
    byType: {
        CLASS_OBSERVATION: number;
        MEETING: number;
        WORKSHOP: number;
        EVALUATION: number;
    };
    upcoming: number;
}

export interface CalendarEvent {
    id: string;
    title: string;
    start: Date;
    end: Date;
    type: ScheduleType;
    status: ScheduleStatus;
    location?: string;
    description?: string;
    supervisor: string;
    teacher: string;
}