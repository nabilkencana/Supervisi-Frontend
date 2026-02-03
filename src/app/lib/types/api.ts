// Generic API Response Types
export interface ApiResponse<T = any> {
    statusCode: number;
    message: string;
    data: T;
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    skip: number;
    take: number;
}

export interface ErrorResponse {
    statusCode: number;
    message: string;
    error?: string;
    details?: any;
    timestamp: string;
    path: string;
}

// Query Parameters
export interface PaginationParams {
    skip?: number;
    take?: number;
    page?: number;
    limit?: number;
}

export interface SortParams {
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface FilterParams {
    [key: string]: any;
}

export interface SearchParams {
    search?: string;
    fields?: string[];
}

// Combined Query Interface
export interface QueryParams extends PaginationParams, SortParams, FilterParams, SearchParams { }