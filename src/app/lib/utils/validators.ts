import * as z from 'zod';

// ============================================
// AUTH VALIDATORS
// ============================================

export const loginSchema = z.object({
    email: z
        .string()
        .min(1, 'Email wajib diisi')
        .email('Format email tidak valid')
        .max(100, 'Email maksimal 100 karakter'),
    password: z
        .string()
        .min(6, 'Password minimal 6 karakter')
        .max(50, 'Password maksimal 50 karakter')
        .regex(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
            'Password harus mengandung huruf besar, huruf kecil, dan angka'
        ),
});

export const registerSchema = z
    .object({
        email: z
            .string()
            .min(1, 'Email wajib diisi')
            .email('Format email tidak valid')
            .max(100, 'Email maksimal 100 karakter'),
        name: z
            .string()
            .min(3, 'Nama minimal 3 karakter')
            .max(100, 'Nama maksimal 100 karakter')
            .regex(/^[a-zA-Z\s]+$/, 'Nama hanya boleh mengandung huruf dan spasi'),
        password: z
            .string()
            .min(6, 'Password minimal 6 karakter')
            .max(50, 'Password maksimal 50 karakter')
            .regex(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                'Password harus mengandung huruf besar, huruf kecil, dan angka'
            ),
        confirmPassword: z.string().min(1, 'Konfirmasi password wajib diisi'),
        role: z.enum(['ADMIN', 'SUPERVISOR', 'TEACHER'], {
            error: 'Role harus dipilih',
        }),
        phone: z
            .string()
            .optional()
            .refine(
                (val) => !val || /^[0-9+\-\s()]+$/.test(val),
                'Format nomor telepon tidak valid'
            )
            .refine(
                (val) => !val || val.length >= 10,
                'Nomor telepon minimal 10 digit'
            )
            .refine(
                (val) => !val || val.length <= 15,
                'Nomor telepon maksimal 15 digit'
            ),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Password dan konfirmasi password tidak cocok',
        path: ['confirmPassword'],
    });

// ============================================
// TEACHER VALIDATORS
// ============================================

export const teacherSchema = z.object({
    userId: z.string().min(1, 'User ID wajib diisi'),
    nip: z
        .string()
        .min(1, 'NIP wajib diisi')
        .max(20, 'NIP maksimal 20 karakter')
        .regex(/^[0-9]+$/, 'NIP hanya boleh mengandung angka'),
    subject: z
        .string()
        .min(1, 'Mata pelajaran wajib diisi')
        .max(100, 'Mata pelajaran maksimal 100 karakter'),
    classroom: z
        .string()
        .max(20, 'Kelas maksimal 20 karakter')
        .optional()
        .refine(
            (val) => !val || /^[0-9A-Z]+$/.test(val),
            'Format kelas tidak valid (contoh: 10A, 12B)'
        ),
});

// ============================================
// SUPERVISOR VALIDATORS
// ============================================

export const supervisorSchema = z.object({
    userId: z.string().min(1, 'User ID wajib diisi'),
    nip: z
        .string()
        .min(1, 'NIP wajib diisi')
        .max(20, 'NIP maksimal 20 karakter')
        .regex(/^[0-9]+$/, 'NIP hanya boleh mengandung angka'),
    specialization: z
        .string()
        .max(100, 'Spesialisasi maksimal 100 karakter')
        .optional(),
});

// ============================================
// SUPERVISION VALIDATORS
// ============================================

export const supervisionSchema = z.object({
    supervisorId: z.string().min(1, 'Supervisor wajib dipilih'),
    teacherId: z.string().min(1, 'Guru wajib dipilih'),
    type: z.enum(['OFFLINE', 'ONLINE', 'HYBRID'], {
        error: 'Tipe supervisi wajib dipilih'
    }),
    date: z.string().min(1, 'Tanggal wajib diisi'),
    notes: z
        .string()
        .max(1000, 'Catatan maksimal 1000 karakter')
        .optional(),
    status: z.enum(['PENDING', 'COMPLETED', 'RESCHEDULED', 'CANCELLED']).default('PENDING'),
});

// ============================================
// ASSESSMENT VALIDATORS
// ============================================

export const assessmentSchema = z.object({
    supervisionId: z.string().min(1, 'Supervisi wajib dipilih'),
    teacherId: z.string().min(1, 'Guru wajib dipilih'),
    aspectName: z
        .string()
        .min(1, 'Nama aspek wajib diisi')
        .max(200, 'Nama aspek maksimal 200 karakter'),
    score: z
        .number()
        .min(1, 'Skor minimal 1')
        .max(5, 'Skor maksimal 5')
        .int('Skor harus bilangan bulat'),
    feedback: z
        .string()
        .max(1000, 'Feedback maksimal 1000 karakter')
        .optional(),
});

export const multipleAssessmentsSchema = z.object({
    assessments: z.array(assessmentSchema).min(1, 'Minimal 1 penilaian'),
});

// ============================================
// SCHEDULE VALIDATORS
// ============================================

export const scheduleSchema = z.object({
    supervisorId: z.string().min(1, 'Supervisor wajib dipilih'),
    teacherId: z.string().min(1, 'Guru wajib dipilih'),
    scheduledDate: z.string().min(1, 'Tanggal dan waktu wajib diisi'),
    type: z.enum(['CLASS_OBSERVATION', 'MEETING', 'WORKSHOP', 'EVALUATION'], {
        error: 'Tipe kegiatan wajib dipilih'
    }),
    location: z
        .string()
        .max(200, 'Lokasi maksimal 200 karakter')
        .optional(),
    description: z
        .string()
        .max(1000, 'Deskripsi maksimal 1000 karakter')
        .optional(),
    status: z
        .enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'RESCHEDULED'])
        .default('SCHEDULED'),
});

export const scheduleStatusSchema = z.object({
    status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'RESCHEDULED']),
    notes: z.string().max(500, 'Catatan maksimal 500 karakter').optional(),
});

// ============================================
// REPORT VALIDATORS
// ============================================

export const reportSchema = z.object({
    supervisorId: z.string().min(1, 'Supervisor wajib dipilih'),
    teacherId: z.string().min(1, 'Guru wajib dipilih'),
    title: z
        .string()
        .min(1, 'Judul wajib diisi')
        .max(200, 'Judul maksimal 200 karakter'),
    content: z
        .string()
        .min(1, 'Konten wajib diisi')
        .max(10000, 'Konten maksimal 10,000 karakter'),
    period: z
        .string()
        .min(1, 'Periode wajib diisi')
        .regex(/^\d{4}-\d{2}$/, 'Format periode: YYYY-MM (contoh: 2024-01)'),
    averageScore: z
        .number()
        .min(0, 'Skor rata-rata minimal 0')
        .max(100, 'Skor rata-rata maksimal 100')
        .optional(),
    recommendations: z
        .string()
        .max(2000, 'Rekomendasi maksimal 2000 karakter')
        .optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
});

export const generateReportSchema = z.object({
    teacherId: z.string().min(1, 'Guru wajib dipilih'),
    period: z
        .string()
        .min(1, 'Periode wajib diisi')
        .regex(/^\d{4}-\d{2}$/, 'Format periode: YYYY-MM (contoh: 2024-01)'),
    title: z
        .string()
        .min(1, 'Judul wajib diisi')
        .max(200, 'Judul maksimal 200 karakter'),
});

// ============================================
// PROFILE VALIDATORS
// ============================================

export const profileSchema = z.object({
    name: z
        .string()
        .min(3, 'Nama minimal 3 karakter')
        .max(100, 'Nama maksimal 100 karakter')
        .regex(/^[a-zA-Z\s]+$/, 'Nama hanya boleh mengandung huruf dan spasi'),
    email: z
        .string()
        .min(1, 'Email wajib diisi')
        .email('Format email tidak valid')
        .max(100, 'Email maksimal 100 karakter'),
    phone: z
        .string()
        .optional()
        .refine(
            (val) => !val || /^[0-9+\-\s()]+$/.test(val),
            'Format nomor telepon tidak valid'
        )
        .refine(
            (val) => !val || val.length >= 10,
            'Nomor telepon minimal 10 digit'
        )
        .refine(
            (val) => !val || val.length <= 15,
            'Nomor telepon maksimal 15 digit'
        ),
    bio: z
        .string()
        .max(500, 'Bio maksimal 500 karakter')
        .optional(),
});

export const changePasswordSchema = z
    .object({
        currentPassword: z
            .string()
            .min(1, 'Password saat ini wajib diisi')
            .max(50, 'Password maksimal 50 karakter'),
        newPassword: z
            .string()
            .min(6, 'Password baru minimal 6 karakter')
            .max(50, 'Password baru maksimal 50 karakter')
            .regex(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                'Password harus mengandung huruf besar, huruf kecil, dan angka'
            ),
        confirmPassword: z.string().min(1, 'Konfirmasi password wajib diisi'),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: 'Password baru dan konfirmasi password tidak cocok',
        path: ['confirmPassword'],
    })
    .refine((data) => data.currentPassword !== data.newPassword, {
        message: 'Password baru harus berbeda dengan password saat ini',
        path: ['newPassword'],
    });

// ============================================
// SEARCH & FILTER VALIDATORS
// ============================================

export const searchSchema = z.object({
    query: z.string().max(100, 'Pencarian maksimal 100 karakter').optional(),
    skip: z.number().min(0, 'Skip minimal 0').default(0),
    take: z.number().min(1, 'Take minimal 1').max(100, 'Take maksimal 100').default(10),
});

export const dateRangeSchema = z.object({
    startDate: z.string().optional(),
    endDate: z.string().optional(),
}).refine(
    (data) => {
        if (!data.startDate || !data.endDate) return true;
        return new Date(data.startDate) <= new Date(data.endDate);
    },
    {
        message: 'Tanggal mulai harus sebelum tanggal akhir',
        path: ['startDate'],
    }
);

// ============================================
// UTILITY FUNCTIONS
// ============================================

export const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

export const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^[0-9+\-\s()]{10,15}$/;
    return phoneRegex.test(phone);
};

export const validateNIP = (nip: string): boolean => {
    const nipRegex = /^[0-9]{8,20}$/;
    return nipRegex.test(nip);
};

export const validatePeriod = (period: string): boolean => {
    const periodRegex = /^\d{4}-\d{2}$/;
    if (!periodRegex.test(period)) return false;

    const [year, month] = period.split('-').map(Number);
    return year >= 2000 && year <= 2100 && month >= 1 && month <= 12;
};

export const validateScore = (score: number): boolean => {
    return score >= 1 && score <= 5 && Number.isInteger(score);
};

export const validateAverageScore = (score: number): boolean => {
    return score >= 0 && score <= 100;
};

// ============================================
// FORMAT VALIDATION FUNCTIONS
// ============================================

export const formatPhoneNumber = (phone: string): string => {
    if (!phone) return '';

    // Remove all non-digit characters
    const digits = phone.replace(/\D/g, '');

    if (digits.length === 0) return '';

    // Format: 0812-3456-7890
    if (digits.length <= 4) return digits;
    if (digits.length <= 8) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
    return `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8, 12)}`;
};

export const formatNIP = (nip: string): string => {
    if (!nip) return '';

    // Remove all non-digit characters
    const digits = nip.replace(/\D/g, '');

    // Group digits in pairs
    const groups = [];
    for (let i = 0; i < digits.length; i += 2) {
        groups.push(digits.slice(i, i + 2));
    }

    return groups.join(' ');
};

export const formatPeriod = (period: string): string => {
    if (!period || !validatePeriod(period)) return period;

    const [year, month] = period.split('-');
    const monthNames = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];

    const monthName = monthNames[parseInt(month) - 1];
    return `${monthName} ${year}`;
};

// ============================================
// VALIDATION ERROR MESSAGES
// ============================================

export const validationMessages = {
    required: (field: string) => `${field} wajib diisi`,
    minLength: (field: string, length: number) => `${field} minimal ${length} karakter`,
    maxLength: (field: string, length: number) => `${field} maksimal ${length} karakter`,
    email: 'Format email tidak valid',
    phone: 'Format nomor telepon tidak valid',
    nip: 'NIP hanya boleh mengandung angka',
    date: 'Format tanggal tidak valid',
    number: 'Harus berupa angka',
    integer: 'Harus berupa bilangan bulat',
    min: (field: string, value: number) => `${field} minimal ${value}`,
    max: (field: string, value: number) => `${field} maksimal ${value}`,
    between: (field: string, min: number, max: number) => `${field} harus antara ${min} dan ${max}`,
};

// ============================================
// TYPE INFERENCES
// ============================================

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type TeacherFormData = z.infer<typeof teacherSchema>;
export type SupervisorFormData = z.infer<typeof supervisorSchema>;
export type SupervisionFormData = z.infer<typeof supervisionSchema>;
export type AssessmentFormData = z.infer<typeof assessmentSchema>;
export type MultipleAssessmentsFormData = z.infer<typeof multipleAssessmentsSchema>;
export type ScheduleFormData = z.infer<typeof scheduleSchema>;
export type ScheduleStatusFormData = z.infer<typeof scheduleStatusSchema>;
export type ReportFormData = z.infer<typeof reportSchema>;
export type GenerateReportFormData = z.infer<typeof generateReportSchema>;
export type ProfileFormData = z.infer<typeof profileSchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
export type SearchFormData = z.infer<typeof searchSchema>;
export type DateRangeFormData = z.infer<typeof dateRangeSchema>;

// ============================================
// CUSTOM VALIDATION RULES
// ============================================

export const customRules = {
    // Future date validation (must be today or in the future)
    futureDate: (date: string) => {
        const selectedDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return selectedDate >= today;
    },

    // Past date validation (must be today or in the past)
    pastDate: (date: string) => {
        const selectedDate = new Date(date);
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        return selectedDate <= today;
    },

    // Business hours validation (8 AM - 5 PM)
    businessHours: (dateTime: string) => {
        const date = new Date(dateTime);
        const hours = date.getHours();
        return hours >= 8 && hours <= 17;
    },

    // Weekend validation (not on Saturday or Sunday)
    notWeekend: (date: string) => {
        const dateObj = new Date(date);
        const day = dateObj.getDay();
        return day !== 0 && day !== 6; // 0 = Sunday, 6 = Saturday
    },

    // Minimum date difference (e.g., at least 1 week from now)
    minDaysFromNow: (date: string, days: number) => {
        const selectedDate = new Date(date);
        const minDate = new Date();
        minDate.setDate(minDate.getDate() + days);
        return selectedDate >= minDate;
    },

    // Maximum date difference (e.g., at most 3 months from now)
    maxDaysFromNow: (date: string, days: number) => {
        const selectedDate = new Date(date);
        const maxDate = new Date();
        maxDate.setDate(maxDate.getDate() + days);
        return selectedDate <= maxDate;
    },
};

// ============================================
// VALIDATION HELPER FUNCTIONS
// ============================================

export const createValidation = <T extends z.ZodTypeAny>(schema: T) => {
    return {
        schema,
        validate: (data: unknown): { success: boolean; errors?: Record<string, string> } => {
            try {
                schema.parse(data);
                return { success: true };
            } catch (error) {
                if (error instanceof z.ZodError) {
                    const errors: Record<string, string> = {};
                    error.issues.forEach((err) => {
                        const path = err.path.join('.');
                        errors[path] = err.message;
                    });
                    return { success: false, errors };
                }
                return { success: false, errors: { _: 'Validasi gagal' } };
            }
        },
        parse: (data: unknown) => schema.parse(data),
        safeParse: (data: unknown) => schema.safeParse(data),
    };
};

export const createFieldValidation = (schema: z.ZodTypeAny, fieldName: string) => {
    return {
        validate: (value: unknown): { isValid: boolean; message?: string } => {
            try {
                schema.parse(value);
                return { isValid: true };
            } catch (error) {
                if (error instanceof z.ZodError) {
                    return { isValid: false, message: error.issues[0]?.message };
                }
                return { isValid: false, message: 'Validasi gagal' };
            }
        },
        getFieldName: () => fieldName,
    };
};

// ============================================
// EXPORT ALL VALIDATORS
// ============================================

export const validators = {
    auth: {
        login: createValidation(loginSchema),
        register: createValidation(registerSchema),
    },
    teacher: createValidation(teacherSchema),
    supervisor: createValidation(supervisorSchema),
    supervision: createValidation(supervisionSchema),
    assessment: createValidation(assessmentSchema),
    multipleAssessments: createValidation(multipleAssessmentsSchema),
    schedule: createValidation(scheduleSchema),
    scheduleStatus: createValidation(scheduleStatusSchema),
    report: createValidation(reportSchema),
    generateReport: createValidation(generateReportSchema),
    profile: {
        profile: createValidation(profileSchema),
        changePassword: createValidation(changePasswordSchema),
    },
    search: createValidation(searchSchema),
    dateRange: createValidation(dateRangeSchema),
};

// ============================================
// COMMON VALIDATION PATTERNS
// ============================================

export const patterns = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    phone: /^[0-9+\-\s()]{10,15}$/,
    nip: /^[0-9]{8,20}$/,
    period: /^\d{4}-\d{2}$/,
    classroom: /^[0-9A-Z]+$/,
    name: /^[a-zA-Z\s]+$/,
    password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    time: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/,
    url: /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/,
};

// ============================================
// DEFAULT VALUES
// ============================================

export const defaultValues = {
    login: {
        email: '',
        password: '',
    },
    register: {
        email: '',
        name: '',
        password: '',
        confirmPassword: '',
        role: 'TEACHER' as const,
        phone: '',
    },
    teacher: {
        userId: '',
        nip: '',
        subject: '',
        classroom: '',
    },
    supervisor: {
        userId: '',
        nip: '',
        specialization: '',
    },
    supervision: {
        supervisorId: '',
        teacherId: '',
        type: 'OFFLINE' as const,
        date: new Date().toISOString(),
        notes: '',
        status: 'PENDING' as const,
    },
    assessment: {
        supervisionId: '',
        teacherId: '',
        aspectName: '',
        score: 3,
        feedback: '',
    },
    schedule: {
        supervisorId: '',
        teacherId: '',
        scheduledDate: new Date().toISOString(),
        type: 'CLASS_OBSERVATION' as const,
        location: '',
        description: '',
        status: 'SCHEDULED' as const,
    },
    report: {
        supervisorId: '',
        teacherId: '',
        title: '',
        content: '',
        period: new Date().toISOString().slice(0, 7), // YYYY-MM
        averageScore: undefined,
        recommendations: '',
        status: 'DRAFT' as const,
    },
    profile: {
        name: '',
        email: '',
        phone: '',
        bio: '',
    },
    changePassword: {
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    },
};

export default validators;