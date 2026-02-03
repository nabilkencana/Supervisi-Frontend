'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbSeparator,
} from '../../components/ui/breadcrumb';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';
import { useAuthStore } from '../../lib/store/auth-store';
import {
    Search,
    Bell,
    Home,
    HelpCircle,
    Mail,
    Globe,
    Moon,
    Sun,
    Settings,
    Calendar,
    Clock,
    User
} from 'lucide-react';
import { useTheme } from 'next-themes';

const breadcrumbMap: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/teachers': 'Data Guru',
    '/teachers/create': 'Tambah Guru',
    '/teachers/[id]': 'Detail Guru',
    '/supervisors': 'Data Supervisor',
    '/supervisors/create': 'Tambah Supervisor',
    '/supervisions': 'Supervisi',
    '/supervisions/create': 'Buat Supervisi',
    '/assessments': 'Penilaian',
    '/assessments/create': 'Buat Penilaian',
    '/schedules': 'Jadwal',
    '/schedules/create': 'Buat Jadwal',
    '/reports': 'Laporan',
    '/reports/create': 'Buat Laporan',
    '/reports/generate': 'Generate Laporan',
    '/profile': 'Profil',
    '/settings': 'Pengaturan',
    '/help': 'Bantuan',
};

export function Header() {
    const pathname = usePathname();
    const { user } = useAuthStore();
    const { theme, setTheme } = useTheme();
    const [searchQuery, setSearchQuery] = useState('');

    const getBreadcrumbs = () => {
        const segments = pathname.split('/').filter(Boolean);

        const breadcrumbs: { href: string; label: string }[] = [];

        let currentPath = '';

        segments.forEach(segment => {
            currentPath += `/${segment}`;

            const label =
                breadcrumbMap[currentPath] ||
                segment.charAt(0).toUpperCase() +
                segment.slice(1).replace(/-/g, ' ');

            breadcrumbs.push({ href: currentPath, label });
        });

        return breadcrumbs;
    };


    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            console.log('Searching for:', searchQuery);
            // Implement search functionality
        }
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Selamat pagi';
        if (hour < 15) return 'Selamat siang';
        if (hour < 18) return 'Selamat sore';
        return 'Selamat malam';
    };

    const getQuickStats = () => {
        if (!user) return null;

        switch (user.role) {
            case 'TEACHER':
                return [
                    { icon: Calendar, label: 'Jadwal', value: '3', color: 'text-blue-600' },
                    { icon: Clock, label: 'Penilaian', value: '12', color: 'text-green-600' },
                ];
            case 'SUPERVISOR':
                return [
                    { icon: Calendar, label: 'Supervisi', value: '5', color: 'text-blue-600' },
                    { icon: Clock, label: 'Pending', value: '3', color: 'text-yellow-600' },
                ];
            case 'ADMIN':
                return [
                    { icon: User, label: 'Guru', value: '24', color: 'text-green-600' },
                    { icon: User, label: 'Supervisor', value: '8', color: 'text-purple-600' },
                ];
            default:
                return [];
        }
    };

    const quickStats = getQuickStats();

    return (
        <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
            {/* Breadcrumb */}
            <div className="hidden md:flex">
                <Breadcrumb>
                    <BreadcrumbList>
                        {getBreadcrumbs().map((breadcrumb, index) => (
                            <React.Fragment key={breadcrumb.href}>
                                {index > 0 && <BreadcrumbSeparator />}
                                <BreadcrumbItem>
                                    <BreadcrumbLink asChild>
                                        <Link
                                            href={breadcrumb.href}
                                            className={index === getBreadcrumbs().length - 1
                                                ? "font-semibold text-foreground"
                                                : "text-muted-foreground hover:text-foreground"
                                            }
                                        >
                                            {index === 0 ? <Home className="h-4 w-4" /> : breadcrumb.label}
                                        </Link>
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                            </React.Fragment>
                        ))}
                    </BreadcrumbList>
                </Breadcrumb>
            </div>

            {/* Search */}
            <div className="flex-1 md:max-w-md">
                <form onSubmit={handleSearch} className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Cari guru, supervisi, laporan..."
                        className="w-full pl-10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </form>
            </div>

            {/* Quick Stats */}
            {quickStats && quickStats.length > 0 && (
                <div className="hidden md:flex items-center gap-4">
                    {quickStats.map((stat, index) => {
                        const Icon = stat.icon;
                        return (
                            <div key={index} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/50">
                                <Icon className={`h-4 w-4 ${stat.color}`} />
                                <div className="text-sm">
                                    <span className="font-semibold">{stat.value}</span>
                                    <span className="text-muted-foreground ml-1">{stat.label}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2">
                {/* Theme Toggle */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-9 w-9">
                            {theme === 'dark' ? (
                                <Sun className="h-4 w-4" />
                            ) : (
                                <Moon className="h-4 w-4" />
                            )}
                            <span className="sr-only">Toggle theme</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setTheme('light')}>
                            <Sun className="mr-2 h-4 w-4" />
                            Terang
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setTheme('dark')}>
                            <Moon className="mr-2 h-4 w-4" />
                            Gelap
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setTheme('system')}>
                            <Globe className="mr-2 h-4 w-4" />
                            Sistem
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                {/* Help */}
                <Button variant="ghost" size="icon" className="h-9 w-9">
                    <HelpCircle className="h-4 w-4" />
                    <span className="sr-only">Bantuan</span>
                </Button>

                {/* Messages */}
                <Button variant="ghost" size="icon" className="h-9 w-9 relative">
                    <Mail className="h-4 w-4" />
                    <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-[10px] font-medium text-white">
                        3
                    </span>
                </Button>

                {/* Notifications */}
                <Button variant="ghost" size="icon" className="h-9 w-9 relative">
                    <Bell className="h-4 w-4" />
                    <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-medium text-white">
                        5
                    </span>
                </Button>

                {/* Settings */}
                <Button variant="ghost" size="icon" className="h-9 w-9">
                    <Settings className="h-4 w-4" />
                    <span className="sr-only">Pengaturan</span>
                </Button>

                {/* User Greeting (Mobile) */}
                <div className="md:hidden text-sm">
                    <div className="font-medium">{getGreeting()},</div>
                    <div className="text-muted-foreground truncate max-w-[120px]">
                        {user?.name?.split(' ')[0]}
                    </div>
                </div>
            </div>
        </header>
    );
}