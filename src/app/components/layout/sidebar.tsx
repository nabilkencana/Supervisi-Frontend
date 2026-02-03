'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '../../lib/utils/helpers';
import { useAuthStore } from '../../lib/store/auth-store';
import { Button } from '../../components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetTrigger,
} from '../../components/ui/sheet';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '../../components/ui/tooltip';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';
import {
    LayoutDashboard,
    Users,
    UserCog,
    ClipboardCheck,
    Calendar,
    FileText,
    Settings,
    LogOut,
    User,
    Bell,
    Menu,
    Home,
    BookOpen,
    BarChart3,
    HelpCircle,
    ChevronDown,
    Mail,
    Shield,
    Clock,
    TrendingUp
} from 'lucide-react';

const menuItems = [
    {
        id: 'dashboard',
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
        description: 'Overview & analytics',
        roles: ['ADMIN', 'SUPERVISOR', 'TEACHER'],
    },
    {
        id: 'teachers',
        title: 'Guru',
        href: '/teachers',
        icon: Users,
        description: 'Manage teachers data',
        roles: ['ADMIN', 'SUPERVISOR'],
    },
    {
        id: 'supervisors',
        title: 'Supervisor',
        href: '/supervisors',
        icon: UserCog,
        description: 'Supervisor management',
        roles: ['ADMIN'],
    },
    {
        id: 'supervisions',
        title: 'Supervisi',
        href: '/supervisions',
        icon: ClipboardCheck,
        description: 'Supervision activities',
        roles: ['ADMIN', 'SUPERVISOR', 'TEACHER'],
    },
    {
        id: 'assessments',
        title: 'Penilaian',
        href: '/assessments',
        icon: FileText,
        description: 'Assessment & scoring',
        roles: ['ADMIN', 'SUPERVISOR', 'TEACHER'],
    },
    {
        id: 'schedules',
        title: 'Jadwal',
        href: '/schedules',
        icon: Calendar,
        description: 'Schedule management',
        roles: ['ADMIN', 'SUPERVISOR', 'TEACHER'],
    },
    {
        id: 'reports',
        title: 'Laporan',
        href: '/reports',
        icon: BarChart3,
        description: 'Reports & analytics',
        roles: ['ADMIN', 'SUPERVISOR', 'TEACHER'],
    },
];

const secondaryMenuItems = [
    {
        id: 'help',
        title: 'Bantuan',
        href: '/help',
        icon: HelpCircle,
        roles: ['ADMIN', 'SUPERVISOR', 'TEACHER'],
    },
    {
        id : 'settings',
        title: 'Pengaturan',
        href: '/profile',
        icon: Settings,
        roles: ['ADMIN', 'SUPERVISOR', 'TEACHER'],
    },
];

export function Sidebar() {
    const pathname = usePathname();
    const { user, logout } = useAuthStore();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [notifications, setNotifications] = useState([
        { id: 1, title: 'Supervisi Baru', message: 'Anda memiliki jadwal supervisi besok', time: '10 menit lalu', read: false },
        { id: 2, title: 'Penilaian Selesai', message: 'Penilaian untuk Bu Sari telah dikirim', time: '1 jam lalu', read: false },
        { id: 3, title: 'Laporan Baru', message: 'Laporan periode Januari 2024 telah tersedia', time: '2 hari lalu', read: true },
    ]);

    const filteredMenuItems = menuItems.filter((item) =>
        item.roles.includes(user?.role || '')
    );

    const filteredSecondaryItems = secondaryMenuItems.filter((item) =>
        item.roles.includes(user?.role || '')
    );

    const unreadNotifications = notifications.filter(n => !n.read).length;

    const handleLogout = () => {
        logout();
        window.location.href = '/login';
    };

    const markAllAsRead = () => {
        setNotifications(notifications.map(n => ({ ...n, read: true })));
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    return (
        <>
            {/* Mobile Navbar */}
            <div className="fixed top-0 z-50 flex h-16 w-full items-center border-b bg-background px-4 md:hidden">
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <Menu className="h-5 w-5" />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-64 p-0">
                        <div className="flex h-full flex-col">
                            <div className="flex h-16 items-center border-b px-4">
                                <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
                                    <div className="h-6 w-6 bg-primary rounded-md flex items-center justify-center">
                                        <BookOpen className="h-4 w-4 text-white" />
                                    </div>
                                    <span className="text-lg">Supervisi Moklet</span>
                                </Link>
                            </div>
                            <nav className="flex-1 overflow-auto py-4">
                                <div className="px-2 space-y-1">
                                    {filteredMenuItems.map((item) => {
                                        const Icon = item.icon;
                                        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

                                        return (
                                            <Link
                                                key={item.id}
                                                href={item.href}
                                                className={cn(
                                                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all',
                                                    isActive
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                                                )}
                                            >
                                                <Icon className="h-4 w-4" />
                                                {item.title}
                                            </Link>
                                        );
                                    })}
                                </div>

                                <div className="mt-8 px-2 space-y-1">
                                    {filteredSecondaryItems.map((item) => {
                                        const Icon = item.icon;
                                        const isActive = pathname === item.href;

                                        return (
                                            <Link
                                                key={item.id}
                                                href={item.href}
                                                className={cn(
                                                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all',
                                                    isActive
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                                                )}
                                            >
                                                <Icon className="h-4 w-4" />
                                                {item.title}
                                            </Link>
                                        );
                                    })}
                                </div>
                            </nav>
                            <div className="border-t p-4">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                        <span className="text-sm font-medium text-primary">
                                            {getInitials(user?.name || '')}
                                        </span>
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">{user?.name}</p>
                                        <p className="text-xs text-muted-foreground capitalize">
                                            {user?.role?.toLowerCase()}
                                        </p>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={handleLogout}
                                        className="h-8 w-8"
                                    >
                                        <LogOut className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </SheetContent>
                </Sheet>

                <div className="ml-4">
                    <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
                        <div className="h-6 w-6 bg-primary rounded-md flex items-center justify-center">
                            <BookOpen className="h-4 w-4 text-white" />
                        </div>
                        <span className="text-lg">Supervisi Moklet</span>
                    </Link>
                </div>

                <div className="ml-auto flex items-center gap-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="relative">
                                <Bell className="h-5 w-5" />
                                {unreadNotifications > 0 && (
                                    <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-medium text-white">
                                        {unreadNotifications}
                                    </span>
                                )}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-80">
                            <DropdownMenuLabel className="flex items-center justify-between">
                                <span>Notifikasi</span>
                                {unreadNotifications > 0 && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={markAllAsRead}
                                        className="text-xs h-6"
                                    >
                                        Tandai semua terbaca
                                    </Button>
                                )}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {notifications.length > 0 ? (
                                notifications.map((notification) => (
                                    <DropdownMenuItem
                                        key={notification.id}
                                        className={cn(
                                            'flex flex-col items-start p-3 cursor-pointer',
                                            !notification.read && 'bg-accent'
                                        )}
                                    >
                                        <div className="flex items-start justify-between w-full">
                                            <div className="font-medium">{notification.title}</div>
                                            <span className="text-xs text-muted-foreground">
                                                {notification.time}
                                            </span>
                                        </div>
                                        <div className="text-sm text-muted-foreground mt-1">
                                            {notification.message}
                                        </div>
                                    </DropdownMenuItem>
                                ))
                            ) : (
                                <DropdownMenuItem className="flex flex-col items-center p-4">
                                    <Bell className="h-8 w-8 text-muted-foreground mb-2" />
                                    <p className="text-sm text-muted-foreground text-center">
                                        Tidak ada notifikasi
                                    </p>
                                </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="justify-center text-primary cursor-pointer">
                                Lihat semua notifikasi
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Desktop Sidebar */}
            <div className={cn(
                "hidden border-r bg-background md:flex md:flex-col",
                isCollapsed ? "w-16" : "w-64"
            )}>
                <div className="flex h-16 items-center border-b px-4">
                    <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
                        <div className="h-6 w-6 bg-primary rounded-md flex items-center justify-center">
                            <BookOpen className="h-4 w-4 text-white" />
                        </div>
                        {!isCollapsed && <span className="text-lg">Supervisi Moklet</span>}
                    </Link>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="ml-auto"
                        onClick={() => setIsCollapsed(!isCollapsed)}
                    >
                        <ChevronDown className={cn(
                            "h-4 w-4 transition-transform",
                            isCollapsed ? "-rotate-90" : ""
                        )} />
                    </Button>
                </div>

                <div className="flex-1 overflow-auto py-4">
                    <nav className="grid items-start px-2">
                        {filteredMenuItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

                            if (isCollapsed) {
                                return (
                                    <TooltipProvider key={item.id}>
                                        <Tooltip delayDuration={0}>
                                            <TooltipTrigger asChild>
                                                <Link
                                                    href={item.href}
                                                    className={cn(
                                                        "flex h-9 w-9 items-center justify-center rounded-lg transition-colors",
                                                        isActive
                                                            ? "bg-primary text-primary-foreground"
                                                            : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                                                    )}
                                                >
                                                    <Icon className="h-4 w-4" />
                                                    <span className="sr-only">{item.title}</span>
                                                </Link>
                                            </TooltipTrigger>
                                            <TooltipContent side="right">
                                                <div className="text-sm font-medium">{item.title}</div>
                                                <div className="text-xs text-muted-foreground">{item.description}</div>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                );
                            }

                            return (
                                <Link
                                    key={item.id}
                                    href={item.href}
                                    className={cn(
                                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all",
                                        isActive
                                            ? "bg-primary text-primary-foreground"
                                            : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                                    )}
                                >
                                    <Icon className="h-4 w-4" />
                                    <div className="flex-1">{item.title}</div>
                                    {isActive && (
                                        <div className="ml-auto h-2 w-2 rounded-full bg-primary-foreground" />
                                    )}
                                </Link>
                            );
                        })}

                        {!isCollapsed && (
                            <div className="mt-8 space-y-1">
                                <div className="px-3 text-xs font-semibold text-muted-foreground">
                                    LAINNYA
                                </div>
                                {filteredSecondaryItems.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = pathname === item.href;

                                    return (
                                        <Link
                                            key={item.id}
                                            href={item.href}
                                            className={cn(
                                                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all",
                                                isActive
                                                    ? "bg-primary text-primary-foreground"
                                                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                                            )}
                                        >
                                            <Icon className="h-4 w-4" />
                                            {item.title}
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </nav>
                </div>

                <div className="border-t p-4">
                    {isCollapsed ? (
                        <TooltipProvider>
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <div className="flex items-center justify-center">
                                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                            <span className="text-sm font-medium text-primary">
                                                {getInitials(user?.name || '')}
                                            </span>
                                        </div>
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent side="right">
                                    <div className="text-sm font-medium">{user?.name}</div>
                                    <div className="text-xs text-muted-foreground capitalize">
                                        {user?.role?.toLowerCase()}
                                    </div>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                    <span className="text-sm font-medium text-primary">
                                        {getInitials(user?.name || '')}
                                    </span>
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium">{user?.name}</p>
                                    <p className="text-xs text-muted-foreground capitalize">
                                        {user?.role?.toLowerCase()}
                                    </p>
                                </div>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                            <LogOut className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuLabel>Akun</DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem asChild>
                                            <Link href="/profile" className="cursor-pointer">
                                                <User className="mr-2 h-4 w-4" />
                                                Profil
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600">
                                            <LogOut className="mr-2 h-4 w-4" />
                                            Keluar
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>

                            {user?.role === 'TEACHER' && (
                                <div className="rounded-lg bg-muted p-3">
                                    <div className="flex items-center gap-2 text-sm">
                                        <TrendingUp className="h-4 w-4 text-green-600" />
                                        <span>Rata-rata: 4.2/5.0</span>
                                    </div>
                                    <div className="mt-1 text-xs text-muted-foreground">
                                        12 penilaian bulan ini
                                    </div>
                                </div>
                            )}

                            {user?.role === 'SUPERVISOR' && (
                                <div className="rounded-lg bg-muted p-3">
                                    <div className="flex items-center gap-2 text-sm">
                                        <Clock className="h-4 w-4 text-blue-600" />
                                        <span>3 supervisi pending</span>
                                    </div>
                                    <div className="mt-1 text-xs text-muted-foreground">
                                        2 jadwal besok
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}