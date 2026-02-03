// Application Constants
export const APP_NAME = 'Supervisi Moklet';
export const APP_DESCRIPTION = 'Sistem Manajemen Supervisi Guru';
export const APP_VERSION = '1.0.0';
export const COMPANY_NAME = 'SMK Telkom Malang';

// API Constants
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
export const API_TIMEOUT = 10000; // 10 seconds
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// Pagination Constants
export const DEFAULT_PAGE_SIZE = 10;
export const DEFAULT_PAGE = 1;
export const MAX_PAGE_SIZE = 100;

// Date & Time Constants
export const DATE_FORMAT = 'dd MMMM yyyy';
export const TIME_FORMAT = 'HH:mm';
export const DATETIME_FORMAT = 'dd MMMM yyyy HH:mm';
export const API_DATE_FORMAT = 'yyyy-MM-dd';
export const API_DATETIME_FORMAT = "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'";

// Validation Constants
export const MIN_PASSWORD_LENGTH = 6;
export const MAX_PASSWORD_LENGTH = 50;
export const MIN_NAME_LENGTH = 3;
export const MAX_NAME_LENGTH = 100;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,3}[-\s.]?[0-9]{3,4}[-\s.]?[0-9]{3,4}$/;

// Role Constants
export const ROLES = {
    ADMIN: 'Administrator',
    SUPERVISOR: 'Supervisor',
    TEACHER: 'Guru',
} as const;

export const ROLE_PERMISSIONS = {
    ADMIN: ['*'],
    SUPERVISOR: [
        'teachers:read',
        'supervisions:read',
        'supervisions:write',
        'assessments:read',
        'assessments:write',
        'schedules:read',
        'schedules:write',
        'reports:read',
        'reports:write',
        'profile:read',
        'profile:write',
    ],
    TEACHER: [
        'supervisions:read',
        'assessments:read',
        'schedules:read',
        'reports:read',
        'profile:read',
        'profile:write',
    ],
} as const;

// Assessment Constants
export const ASSESSMENT_ASPECTS = [
    'Lesson Planning',
    'Classroom Management',
    'Teaching Methods',
    'Student Engagement',
    'Assessment Techniques',
    'Content Knowledge',
    'Communication Skills',
    'Professionalism',
    'Technology Integration',
    'Differentiation',
] as const;

export const ASSESSMENT_SCORES = {
    1: 'Sangat Kurang',
    2: 'Kurang',
    3: 'Cukup',
    4: 'Baik',
    5: 'Sangat Baik',
} as const;

export const ASSESSMENT_COLORS = {
    1: '#ef4444', // red
    2: '#f97316', // orange
    3: '#eab308', // yellow
    4: '#22c55e', // green
    5: '#15803d', // dark green
} as const;

// Status Constants
export const STATUS_COLORS = {
    // Supervision Status
    SUPERVISION_PENDING: { bg: '#fef3c7', text: '#92400e' },
    SUPERVISION_COMPLETED: { bg: '#d1fae5', text: '#065f46' },
    SUPERVISION_RESCHEDULED: { bg: '#dbeafe', text: '#1e40af' },
    SUPERVISION_CANCELLED: { bg: '#fee2e2', text: '#991b1b' },

    // Schedule Status
    SCHEDULE_SCHEDULED: { bg: '#dbeafe', text: '#1e40af' },
    SCHEDULE_IN_PROGRESS: { bg: '#fef3c7', text: '#92400e' },
    SCHEDULE_COMPLETED: { bg: '#d1fae5', text: '#065f46' },
    SCHEDULE_CANCELLED: { bg: '#fee2e2', text: '#991b1b' },
    SCHEDULE_RESCHEDULED: { bg: '#f3e8ff', text: '#6b21a8' },

    // Report Status
    REPORT_DRAFT: { bg: '#f3f4f6', text: '#374151' },
    REPORT_PUBLISHED: { bg: '#d1fae5', text: '#065f46' },
    REPORT_ARCHIVED: { bg: '#f3e8ff', text: '#6b21a8' },
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
    TOKEN: 'token',
    USER: 'user',
    THEME: 'theme',
    LANGUAGE: 'language',
    RECENT_SEARCHES: 'recent_searches',
} as const;

// Feature Flags
export const FEATURE_FLAGS = {
    ENABLE_NOTIFICATIONS: true,
    ENABLE_FILE_UPLOAD: true,
    ENABLE_EXPORT: true,
    ENABLE_ANALYTICS: true,
    ENABLE_MULTI_LANGUAGE: false,
} as const;

// Error Messages
export const ERROR_MESSAGES = {
    NETWORK_ERROR: 'Koneksi jaringan terputus. Periksa koneksi internet Anda.',
    TIMEOUT_ERROR: 'Permintaan waktu habis. Silakan coba lagi.',
    UNAUTHORIZED: 'Anda tidak memiliki akses. Silakan login kembali.',
    FORBIDDEN: 'Anda tidak memiliki izin untuk mengakses fitur ini.',
    NOT_FOUND: 'Data tidak ditemukan.',
    SERVER_ERROR: 'Terjadi kesalahan pada server. Silakan coba lagi nanti.',
    VALIDATION_ERROR: 'Data yang dimasukkan tidak valid.',
    UNKNOWN_ERROR: 'Terjadi kesalahan yang tidak diketahui.',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
    CREATE_SUCCESS: 'Data berhasil ditambahkan.',
    UPDATE_SUCCESS: 'Data berhasil diperbarui.',
    DELETE_SUCCESS: 'Data berhasil dihapus.',
    LOGIN_SUCCESS: 'Login berhasil.',
    LOGOUT_SUCCESS: 'Logout berhasil.',
    UPLOAD_SUCCESS: 'File berhasil diunggah.',
    EXPORT_SUCCESS: 'Data berhasil diekspor.',
} as const;