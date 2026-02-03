import { Supervision } from './supervision';
import { Teacher } from './teacher';

export interface Assessment {
    id: string;
    supervisionId: string;
    teacherId: string;
    aspectName: string;
    score: number;
    feedback?: string;
    createdAt: string;
    supervision?: Supervision;
    teacher?: Teacher;
}

export interface CreateAssessmentRequest {
    supervisionId: string;
    teacherId: string;
    aspectName: string;
    score: number;
    feedback?: string;
}

export interface CreateMultipleAssessmentsRequest {
    assessments: CreateAssessmentRequest[];
}

export interface UpdateAssessmentRequest {
    aspectName?: string;
    score?: number;
    feedback?: string;
}

export interface TeacherAssessmentSummary {
    teacher: Teacher;
    averageScore: number;
    totalAssessments: number;
    assessments: Assessment[];
    aspectSummary: Record<string, {
        scores: number[];
        average: number;
    }>;
}

export interface AssessmentFilters {
    teacherId?: string;
    supervisorId?: string;
    supervisionId?: string;
    startDate?: string;
    endDate?: string;
    minScore?: number;
    maxScore?: number;
    skip?: number;
    take?: number;
}

export interface AssessmentStats {
    total: number;
    averageScore: number;
    byScore: {
        '1': number;
        '2': number;
        '3': number;
        '4': number;
        '5': number;
    };
    byAspect: Record<string, number>;
}