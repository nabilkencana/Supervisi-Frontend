'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '../../lib/store/auth-store';

const publicRoutes = ['/login', '/register'];

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const { isAuthenticated, isLoading } = useAuthStore();

    useEffect(() => {
        // Check authentication on route change
        if (isLoading) return;

        const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route));

        if (!isAuthenticated && !isPublicRoute) {
            router.push('/login');
        } else if (isAuthenticated && isPublicRoute) {
            router.push('/dashboard');
        }
    }, [isAuthenticated, isLoading, pathname, router]);

    // Show loading state while checking authentication
    if (isLoading && !publicRoutes.some(route => pathname.startsWith(route))) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-4 text-gray-600">Memverifikasi sesi...</p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}