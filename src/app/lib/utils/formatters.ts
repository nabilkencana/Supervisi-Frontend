import { format, formatDistance, formatRelative, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

// Date Formatters
export function formatDate(
    date: string | Date,
    formatStr: string = 'dd MMMM yyyy'
): string {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, formatStr, { locale: id });
}

export function formatDateTime(
    date: string | Date,
    formatStr: string = 'dd MMMM yyyy HH:mm'
): string {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, formatStr, { locale: id });
}

export function formatTime(
    date: string | Date,
    formatStr: string = 'HH:mm'
): string {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, formatStr, { locale: id });
}

export function formatRelativeTime(date: string | Date): string {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return formatRelative(dateObj, new Date(), { locale: id });
}

export function formatTimeAgo(date: string | Date): string {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return formatDistance(dateObj, new Date(), {
        addSuffix: true,
        locale: id,
    });
}

// Number Formatters
export function formatNumber(
    num: number,
    options?: Intl.NumberFormatOptions
): string {
    return new Intl.NumberFormat('id-ID', options).format(num);
}

export function formatCurrency(
    amount: number,
    currency: string = 'IDR'
): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export function formatPercentage(
    value: number,
    decimals: number = 1
): string {
    return `${value.toFixed(decimals)}%`;
}

// Text Formatters
export function truncateText(
    text: string,
    maxLength: number = 100,
    suffix: string = '...'
): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - suffix.length) + suffix;
}

export function capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

export function capitalizeWords(text: string): string {
    return text
        .split(' ')
        .map(word => capitalize(word))
        .join(' ');
}

export function snakeToTitleCase(text: string): string {
    return text
        .split('_')
        .map(word => capitalize(word))
        .join(' ');
}

export function camelToTitleCase(text: string): string {
    return text
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, str => str.toUpperCase())
        .trim();
}

// File Size Formatter
export function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Phone Number Formatter
export function formatPhoneNumber(phone: string): string {
    if (!phone) return '-';

    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');

    // Check if the number starts with Indonesian country code
    if (cleaned.startsWith('62')) {
        return cleaned.replace(/^62/, '0');
    }

    // Check if the number starts with +62
    if (cleaned.startsWith('62')) {
        return '0' + cleaned.substring(2);
    }

    return cleaned;
}

// NIP Formatter
export function formatNIP(nip: string): string {
    if (!nip) return '-';

    // Format: XX XX XX XXXX XXX
    const cleaned = nip.replace(/\D/g, '');

    if (cleaned.length === 18) {
        return cleaned.replace(/(\d{2})(\d{2})(\d{2})(\d{4})(\d{3})/, '$1 $2 $3 $4 $5');
    }

    return cleaned;
}

// Assessment Score Formatter
export function formatAssessmentScore(score: number): string {
    const scoreLabels = {
        1: 'Sangat Kurang',
        2: 'Kurang',
        3: 'Cukup',
        4: 'Baik',
        5: 'Sangat Baik',
    };

    return scoreLabels[score as keyof typeof scoreLabels] || 'Tidak Valid';
}

// Status Formatter
export function formatStatus(status: string): string {
    return snakeToTitleCase(status);
}

// Role Formatter
export function formatRole(role: string): string {
    const roleLabels = {
        ADMIN: 'Administrator',
        SUPERVISOR: 'Supervisor',
        TEACHER: 'Guru',
    };

    return roleLabels[role as keyof typeof roleLabels] || role;
}

// Period Formatter (YYYY-MM to Month Year)
export function formatPeriod(period: string): string {
    if (!period || period.length !== 7) return period;

    const [year, month] = period.split('-');
    const monthNames = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];

    const monthIndex = parseInt(month, 10) - 1;
    if (monthIndex >= 0 && monthIndex < 12) {
        return `${monthNames[monthIndex]} ${year}`;
    }

    return period;
}

// Duration Formatter
export function formatDuration(minutes: number): string {
    if (minutes < 60) {
        return `${minutes} menit`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (remainingMinutes === 0) {
        return `${hours} jam`;
    }

    return `${hours} jam ${remainingMinutes} menit`;
}

// Initials Formatter
export function getInitials(name: string): string {
    if (!name) return '?';

    return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .substring(0, 2);
}