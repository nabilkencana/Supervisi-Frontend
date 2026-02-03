import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date, formatStr = "dd MMM yyyy") {
    return new Date(date).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
    })
}

export function formatDateTime(date: string | Date) {
    return new Date(date).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    })
}

export function truncateText(text: string, maxLength: number) {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + "..."
}

export function getInitials(name: string) {
    return name
        .split(" ")
        .map((word) => word[0])
        .join("")
        .toUpperCase()
        .substring(0, 2)
}

export function formatNumber(num: number) {
    return new Intl.NumberFormat("id-ID").format(num)
}

export function getStatusColor(status: string) {
    const colors: Record<string, string> = {
        PENDING: "bg-yellow-100 text-yellow-800",
        COMPLETED: "bg-green-100 text-green-800",
        CANCELLED: "bg-red-100 text-red-800",
        RESCHEDULED: "bg-blue-100 text-blue-800",
        DRAFT: "bg-gray-100 text-gray-800",
        PUBLISHED: "bg-green-100 text-green-800",
        ARCHIVED: "bg-purple-100 text-purple-800",
        SCHEDULED: "bg-blue-100 text-blue-800",
        IN_PROGRESS: "bg-yellow-100 text-yellow-800",
    }
    return colors[status] || "bg-gray-100 text-gray-800"
}

export function getRoleBadgeColor(role: string) {
    const colors: Record<string, string> = {
        ADMIN: "bg-red-100 text-red-800",
        SUPERVISOR: "bg-blue-100 text-blue-800",
        TEACHER: "bg-green-100 text-green-800",
    }
    return colors[role] || "bg-gray-100 text-gray-800"
}