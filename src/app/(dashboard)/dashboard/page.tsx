'use client';

import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../lib/store/auth-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import {
    Users,
    UserCog,
    ClipboardCheck,
    FileText,
    Calendar,
    TrendingUp,
    Award,
    Clock,
    BarChart3
} from 'lucide-react';
import { teachersApi } from '../../lib/api/teachers-api';
import { supervisionsApi } from '../../lib/api/supervisions-api';
import { assessmentsApi } from '../../lib/api/assessments-api';
import { schedulesApi } from '../../lib/api/schedules-api';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function DashboardPage() {
    const { user } = useAuthStore();
    const [stats, setStats] = useState({
        totalTeachers: 0,
        totalSupervisions: 0,
        totalAssessments: 0,
        totalSchedules: 0,
        pendingSupervisions: 0,
        averageScore: 0,
    });
    const [loading, setLoading] = useState(true);
    const [recentActivities, setRecentActivities] = useState<any[]>([]);

    useEffect(() => {
        if (user) {
            fetchDashboardData();
        }
    }, [user]);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            // Fetch data berdasarkan role
            switch (user?.role) {
                case 'ADMIN':
                    await fetchAdminData();
                    break;
                case 'SUPERVISOR':
                    await fetchSupervisorData();
                    break;
                case 'TEACHER':
                    await fetchTeacherData();
                    break;
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const safeExtract = (result: PromiseSettledResult<any>) => {
        if (result.status === 'fulfilled' && result.value?.data) {
            return result.value.data;
        }
        return [];
    };

    const fetchAdminData = async () => {
        try {
            const results = await Promise.allSettled([
                teachersApi.getAll(0, 1),
                supervisionsApi.getAll(0, 1),
                assessmentsApi.getAll(0, 1),
                schedulesApi.getAll(0, 1),
            ]);

            const teachers = safeExtract(results[0]);
            const supervisions = safeExtract(results[1]);
            const assessments = safeExtract(results[2]);
            const schedules = safeExtract(results[3]);

            setStats({
                totalTeachers: teachers.length,
                totalSupervisions: supervisions.length,
                totalAssessments: assessments.length,
                totalSchedules: schedules.length,
                pendingSupervisions: 0,
                averageScore: 0,
            });
        } catch (error) {
            console.error('Error in fetchAdminData:', error);
        }
    };


    
    const fetchSupervisorData = async () => {
        try {
            const [supervisionsResult, assessmentsResult, schedulesResult] = await Promise.allSettled([
                supervisionsApi.getAll(0, 100, { supervisorId: user?.id }),
                assessmentsApi.getAll(0, 1, { supervisorId: user?.id }),
                schedulesApi.getAll(0, 1, { supervisorId: user?.id })
            ]);

            // Pastikan data aman
            const supervisionsRes = supervisionsResult.status === 'fulfilled' && supervisionsResult.value
                ? supervisionsResult.value
                : { data: [], total: 0, skip: 0, take: 0 };

            const assessmentsRes = assessmentsResult.status === 'fulfilled' && assessmentsResult.value
                ? assessmentsResult.value
                : { data: [], total: 0, skip: 0, take: 0 };

            const schedulesRes = schedulesResult.status === 'fulfilled' && schedulesResult.value
                ? schedulesResult.value
                : { data: [], total: 0, skip: 0, take: 0 };

            const pendingCount = supervisionsRes.data?.filter((s: any) => s.status === 'PENDING').length || 0;

            setStats({
                totalTeachers: 0,
                totalSupervisions: supervisionsRes.total || 0,
                totalAssessments: assessmentsRes.total || 0,
                totalSchedules: schedulesRes.total || 0,
                pendingSupervisions: pendingCount,
                averageScore: 0,
            });
        } catch (error) {
            console.error('Error in fetchSupervisorData:', error);
            setStats({
                totalTeachers: 0,
                totalSupervisions: 0,
                totalAssessments: 0,
                totalSchedules: 0,
                pendingSupervisions: 0,
                averageScore: 0,
            });
        }
    };



    const fetchTeacherData = async () => {
        if (user?.role !== 'TEACHER') {
            console.log('User is not a teacher');
            return;
        }

        try {
            console.log('Fetching teacher data for user ID:', user.id);

            const teacher = await teachersApi.getMyProfile();

            if (!teacher) {
                console.error('Teacher profile not found for user:', user.id);
                return;
            }


            if (!teacher) {
                console.error('Teacher not found for user ID:', user.id);
                setStats({
                    totalTeachers: 0,
                    totalSupervisions: 0,
                    totalAssessments: 0,
                    totalSchedules: 0,
                    pendingSupervisions: 0,
                    averageScore: 0,
                });
                return;
            }

            const teacherId = teacher.id;
            console.log('Found teacher ID:', teacherId, 'for user ID:', user.id);

            // 2. Fetch data menggunakan teacher.id yang benar
            const [summary, assessmentsRes, schedulesRes] = await Promise.all([
                assessmentsApi.getTeacherSummary(teacherId),
                assessmentsApi.getAll(0, 1000, { teacherId }),
                schedulesApi.getAll(0, 1000, { teacherId })
            ]);

            console.log('Teacher summary:', summary);
            console.log('Assessments total:', assessmentsRes?.total);
            console.log('Schedules total:', schedulesRes?.total);

            // Format average score
            const averageScore = summary.averageScore || 0;
            const formattedScore = typeof averageScore === 'number'
                ? parseFloat(averageScore.toFixed(2))
                : 0;

            setStats({
                totalTeachers: 0,
                totalSupervisions: 0,
                totalAssessments: assessmentsRes?.total ?? 0,
                totalSchedules: schedulesRes?.total ?? 0,
                pendingSupervisions: 0,
                averageScore: formattedScore,
            });

            // Set recent activities
            if (summary.assessments && Array.isArray(summary.assessments)) {
                const activities = summary.assessments.slice(0, 5).map((assessment: any) => ({
                    id: assessment.id,
                    title: `Penilaian ${assessment.aspectName || 'Tidak ada nama aspek'}`,
                    description: `Skor: ${assessment.score || 0}`,
                    time: assessment.createdAt
                        ? format(new Date(assessment.createdAt), 'dd MMM yyyy')
                        : format(new Date(), 'dd MMM yyyy'),
                    icon: FileText
                }));
                setRecentActivities(activities);
            } else if (assessmentsRes.data && Array.isArray(assessmentsRes.data)) {
                const activities = assessmentsRes.data.slice(0, 5).map((assessment: any) => ({
                    id: assessment.id,
                    title: `Penilaian ${assessment.aspectName || 'Tidak ada nama aspek'}`,
                    description: `Skor: ${assessment.score || 0}`,
                    time: assessment.createdAt
                        ? format(new Date(assessment.createdAt), 'dd MMM yyyy')
                        : format(new Date(), 'dd MMM yyyy'),
                    icon: FileText
                }));
                setRecentActivities(activities);
            }

        } catch (error: any) {
            console.error('Error in fetchTeacherData:', error);

            if (error.response) {
                console.error('Error response:', error.response.data);
                console.error('Error status:', error.response.status);
            }

            setStats({
                totalTeachers: 0,
                totalSupervisions: 0,
                totalAssessments: 0,
                totalSchedules: 0,
                pendingSupervisions: 0,
                averageScore: 0,
            });
        }
    };


    const getRoleBasedCards = () => {
        const baseCards = [
            {
                title: 'Jadwal',
                value: stats.totalSchedules,
                icon: Calendar,
                color: 'bg-blue-500',
                href: '/schedules',
            },
            {
                title: 'Supervisi',
                value: stats.totalSupervisions,
                icon: ClipboardCheck,
                color: 'bg-green-500',
                href: '/supervisions',
            },
            {
                title: 'Penilaian',
                value: stats.totalAssessments,
                icon: FileText,
                color: 'bg-purple-500',
                href: '/assessments',
            },
        ];

        if (user?.role === 'ADMIN') {
            baseCards.unshift({
                title: 'Guru',
                value: stats.totalTeachers,
                icon: Users,
                color: 'bg-orange-500',
                href: '/teachers',
            });
        }

        if (user?.role === 'SUPERVISOR') {
            baseCards.push({
                title: 'Pending',
                value: stats.pendingSupervisions,
                icon: Clock,
                color: 'bg-yellow-500',
                href: '/supervisions?status=PENDING',
            });
        }

        if (user?.role === 'TEACHER') {
            baseCards.push({
                title: 'Rata-rata',
                value: stats.averageScore,
                icon: Award,
                color: 'bg-red-500',
                href: '/assessments',
            });
        }

        return baseCards;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-4 text-gray-600">Memuat dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-muted-foreground">
                        Selamat datang, {user?.name}! Berikut ringkasan aktivitas Anda.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                        {user?.role}
                    </span>
                    <Button variant="outline" size="sm">
                        {format(new Date(), 'dd MMMM yyyy', { locale: id })}
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {getRoleBasedCards().map((card) => {
                    const Icon = card.icon;
                    return (
                        <Card key={card.title} className="hover:shadow-lg transition-shadow">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                                <div className={`${card.color} p-2 rounded-lg`}>
                                    <Icon className="h-4 w-4 text-white" />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{card.value}</div>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Total {card.title.toLowerCase()}
                                </p>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Recent Activities */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Aktivitas Terbaru</CardTitle>
                        <CardDescription>
                            Aktivitas supervisi dan penilaian terbaru
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {recentActivities.length > 0 ? (
                                recentActivities.map((activity) => (
                                    <div
                                        key={activity.id}
                                        className="flex items-center justify-between p-3 rounded-lg border"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                                <activity.icon className="h-4 w-4 text-primary" />
                                            </div>
                                            <div>
                                                <p className="font-medium">{activity.title}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {activity.description}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-sm text-muted-foreground">
                                            {activity.time}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8">
                                    <BarChart3 className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500">Belum ada aktivitas</p>
                                    <p className="text-sm text-gray-400">
                                        Aktivitas akan muncul di sini
                                    </p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Aksi Cepat</CardTitle>
                        <CardDescription>Tindakan yang sering dilakukan</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {user?.role === 'SUPERVISOR' && (
                                <>
                                    <Button className="w-full justify-start" variant="outline">
                                        <ClipboardCheck className="mr-2 h-4 w-4" />
                                        Buat Supervisi Baru
                                    </Button>
                                    <Button className="w-full justify-start" variant="outline">
                                        <FileText className="mr-2 h-4 w-4" />
                                        Buat Penilaian
                                    </Button>
                                    <Button className="w-full justify-start" variant="outline">
                                        <Calendar className="mr-2 h-4 w-4" />
                                        Buat Jadwal
                                    </Button>
                                </>
                            )}
                            {user?.role === 'TEACHER' && (
                                <>
                                    <Button className="w-full justify-start" variant="outline">
                                        <FileText className="mr-2 h-4 w-4" />
                                        Lihat Penilaian Saya
                                    </Button>
                                    <Button className="w-full justify-start" variant="outline">
                                        <Calendar className="mr-2 h-4 w-4" />
                                        Lihat Jadwal Saya
                                    </Button>
                                </>
                            )}
                            {user?.role === 'ADMIN' && (
                                <>
                                    <Button className="w-full justify-start" variant="outline">
                                        <Users className="mr-2 h-4 w-4" />
                                        Tambah Guru
                                    </Button>
                                    <Button className="w-full justify-start" variant="outline">
                                        <UserCog className="mr-2 h-4 w-4" />
                                        Tambah Supervisor
                                    </Button>
                                </>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}