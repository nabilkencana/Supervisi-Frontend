import { Supervisor } from './supervisor';

export type ReportStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface Report {
    id: string;
    supervisorId: string;
    teacherId: string;
    title: string;
    content: string;
    period: string;
    averageScore?: number;
    recommendations?: string;
    status: ReportStatus;
    generatedAt: string;
    createdAt: string;
    updatedAt: string;
    supervisor?: Supervisor;
}

export interface CreateReportRequest {
    supervisorId: string;
    teacherId: string;
    title: string;
    content: string;
    period: string;
    averageScore?: number;
    recommendations?: string;
    status?: ReportStatus;
}

export interface GenerateReportRequest {
    teacherId: string;
    period: string;
    title: string;
}

export interface UpdateReportRequest {
    title?: string;
    content?: string;
    period?: string;
    averageScore?: number;
    recommendations?: string;
    status?: ReportStatus;
}

export interface ReportFilters {
    supervisorId?: string;
    teacherId?: string;
    period?: string;
    status?: string;
    skip?: number;
    take?: number;
}

export interface ReportStats {
    total: number;
    byStatus: {
        DRAFT: number;
        PUBLISHED: number;
        ARCHIVED: number;
    };
    byPeriod: Record<string, number>;
    averageScore: number;
}

export interface ReportTemplate {
    title: string;
    sections: string[];
    aspects: string[];
    recommendations: string[];
}