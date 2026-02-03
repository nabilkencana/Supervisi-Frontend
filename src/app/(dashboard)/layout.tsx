'use client';

import React from 'react';
import { Sidebar } from '../components/layout/sidebar';
import { Header } from '../components/layout/header';
import { Footer } from '../components/layout/footer';
import { Toaster } from '../components/ui/toaster';
import { ThemeProvider } from '../components/providers/theme-provider';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
        >
            <div className="flex min-h-screen w-full bg-background">
                {/* Sidebar - Fixed position */}
                <Sidebar />

                {/* Main Content Area - Takes remaining space */}
                <div className="flex-1 flex flex-col min-h-screen">
                    {/* Header - Sticky */}
                    <Header />

                    {/* Main Content - Scrollable */}
                    <main className="flex-1 overflow-y-auto">
                        <div className="container mx-auto px-4 py-6 md:px-6 md:py-8">
                            {children}
                        </div>
                    </main>
                </div>

                <Toaster />
            </div>
        </ThemeProvider>
    );
}