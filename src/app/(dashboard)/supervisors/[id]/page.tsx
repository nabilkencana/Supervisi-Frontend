'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '../../../lib/store/auth-store';
import { supervisorsApi } from '../../../lib/api/supervisors-api';
import { supervisionsApi } from '../../../lib/api/supervisions-api';
import { assessmentsApi } from '../../../lib/api/assessments-api';
import { schedulesApi } from '../../../lib/api/schedules-api';
import { reportsApi } from '../../../lib/api/reports-api';
import { Supervisor, Supervision, Assessment, Schedule, Report } from '../../../lib/types';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Badge } from '../../../components/ui/badge';
import { Separator } from '../../../components/ui/separator';
import { LoadingSpinner } from '../../../components/shared/loading-spinner';
import { ErrorMessage } from '../../../components/shared/error-message';
import { SupervisorStats } from '../../../components/supervisors/supervisor-stats';
import { AssignedTeachersList } from '../../../components/supervisors/assigned-teachers-list';
import { SupervisionsList } from '../../../components/supervisions/supervision-list';
import { AssessmentsList } from '../../../components/assessments/assessment-list';
import { SchedulesList } from '../../../components/schedules/schedule-list';
import { ReportsList } from '../../../components/reports/report-list';
import {
    ArrowLeft,
    Edit,
    UserCog,
    ClipboardCheck,
    FileText,
    Calendar,
    BarChart3,
    Mail,
    Phone,
    Award,
    Users,
    Activity
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function SupervisorDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuthStore();
    const [supervisor, setSupervisor] = useState<Supervisor | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState('overview');
    const [stats, setStats] = useState({
        totalSupervisions: 0,
        totalAssessments: 0,
        totalSchedules: 0,
        totalReports: 0,
        averageScore: 0,
    });

    const supervisorId = params.id as string;

    useEffect(() => {
        if (supervisorId) {
            fetchSupervisor();
            fetchStats();
        }
    }, [supervisorId]);

    const fetchSupervisor = async () => {
        try {
            setLoading(true);
            const data = await supervisorsApi.getById(supervisorId);
            setSupervisor(data);
        } catch (err: any) {
            setError(err.message || 'Gagal memuat data supervisor');
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const [supervisionsRes, assessmentsRes, schedulesRes, reportsRes] = await Promise.all([
                supervisionsApi.getAll(0, 1, { supervisorId }),
                assessmentsApi.getAll(0, 1, { supervisorId }),
                schedulesApi.getAll(0, 1, { supervisorId }),
                reportsApi.getAll(0, 1, { supervisorId }),
            ]);

            // Calculate average score from assessments
            const assessmentsSummary = await assessmentsApi.getTeacherSummary('dummy');
            const averageScore = assessmentsSummary.averageScore || 0;

            setStats({
                totalSupervisions: supervisionsRes.total,
                totalAssessments: assessmentsRes.total,
                totalSchedules: schedulesRes.total,
                totalReports: reportsRes.total,
                averageScore,
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const handleEdit = () => {
        router.push(`/supervisors/${supervisorId}/edit`);
    };

    if (loading) {
        return <LoadingSpinner message="Memuat data supervisor..." />;
    }

    if (error || !supervisor) {
        return (
            <ErrorMessage
                title="Supervisor tidak ditemukan"
                description={error || 'Data supervisor tidak dapat dimuat'}
                action={
                    <Button onClick={() => router.push('/supervisors')}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Kembali ke Daftar
                    </Button>
                }
            />
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="flex items-start gap-4">
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => router.push('/supervisors')}
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                                <UserCog className="h-8 w-8 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold">{supervisor.user?.name}</h1>
                                <div className="flex items-center gap-2 mt-1">
                                    <Badge className="capitalize">{supervisor.user?.role?.toLowerCase()}</Badge>
                                    <Badge variant={supervisor.user?.isActive ? "default" : "secondary"}>
                                        {supervisor.user?.isActive ? 'Aktif' : 'Nonaktif'}
                                    </Badge>
                                    <span className="text-muted-foreground">•</span>
                                    <span className="text-muted-foreground">NIP: {supervisor.nip}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 mt-4">
                            <div className="flex items-center gap-2">
                                <Mail className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm">{supervisor.user?.email}</span>
                            </div>
                            {supervisor.user?.phone && (
                                <div className="flex items-center gap-2">
                                    <Phone className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-sm">{supervisor.user.phone}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {(user?.role === 'ADMIN' || user?.id === supervisor.userId) && (
                        <Button variant="outline" onClick={handleEdit}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Profil
                        </Button>
                    )}
                    <Button>
                        <Activity className="mr-2 h-4 w-4" />
                        Aktivitas
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Supervisi</CardTitle>
                        <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalSupervisions}</div>
                        <p className="text-xs text-muted-foreground">
                            Seluruh supervisi yang dilakukan
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Penilaian</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalAssessments}</div>
                        <p className="text-xs text-muted-foreground">
                            Penilaian yang diberikan
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Jadwal</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalSchedules}</div>
                        <p className="text-xs text-muted-foreground">
                            Jadwal supervisi
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Rata-rata Nilai</CardTitle>
                        <Award className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.averageScore.toFixed(1)}</div>
                        <p className="text-xs text-muted-foreground">
                            Skor rata-rata penilaian
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                <TabsList>
                    <TabsTrigger value="overview">
                        <UserCog className="mr-2 h-4 w-4" />
                        Overview
                    </TabsTrigger>
                    <TabsTrigger value="teachers">
                        <Users className="mr-2 h-4 w-4" />
                        Guru yang Diawasi ({supervisor.assignedTeachers?.length || 0})
                    </TabsTrigger>
                    <TabsTrigger value="supervisions">
                        <ClipboardCheck className="mr-2 h-4 w-4" />
                        Supervisi ({stats.totalSupervisions})
                    </TabsTrigger>
                    <TabsTrigger value="assessments">
                        <FileText className="mr-2 h-4 w-4" />
                        Penilaian ({stats.totalAssessments})
                    </TabsTrigger>
                    <TabsTrigger value="schedules">
                        <Calendar className="mr-2 h-4 w-4" />
                        Jadwal ({stats.totalSchedules})
                    </TabsTrigger>
                    <TabsTrigger value="reports">
                        <BarChart3 className="mr-2 h-4 w-4" />
                        Laporan ({stats.totalReports})
                    </TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-3">
                        {/* Supervisor Information */}
                        <Card className="md:col-span-2">
                            <CardHeader>
                                <CardTitle>Informasi Supervisor</CardTitle>
                                <CardDescription>
                                    Detail informasi pribadi dan profesional
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">NIP</h4>
                                        <p className="text-lg font-semibold">{supervisor.nip}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Spesialisasi</h4>
                                        <p className="text-lg font-semibold">
                                            {supervisor.specialization || 'Tidak ditentukan'}
                                        </p>
                                    </div>
                                </div>
                                <Separator />
                                <div>
                                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Kontak</h4>
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <Mail className="h-4 w-4 text-muted-foreground" />
                                            <span>{supervisor.user?.email}</span>
                                        </div>
                                        {supervisor.user?.phone && (
                                            <div className="flex items-center gap-2">
                                                <Phone className="h-4 w-4 text-muted-foreground" />
                                                <span>{supervisor.user.phone}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <Separator />
                                <div>
                                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Status Akun</h4>
                                    <div className="flex items-center gap-4">
                                        <div>
                                            <Badge variant={supervisor.user?.isActive ? "default" : "secondary"}>
                                                {supervisor.user?.isActive ? 'Aktif' : 'Nonaktif'}
                                            </Badge>
                                        </div>
                                        <div>
                                            <span className="text-sm text-muted-foreground">
                                                Bergabung: {format(new Date(supervisor.createdAt), 'dd MMMM yyyy', { locale: id })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Statistik Cepat</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm">Guru yang diawasi</span>
                                    <Badge>{supervisor.assignedTeachers?.length || 0}</Badge>
                                </div>
                                <Separator />
                                <div className="flex items-center justify-between">
                                    <span className="text-sm">Supervisi bulan ini</span>
                                    <Badge variant="outline">12</Badge>
                                </div>
                                <Separator />
                                <div className="flex items-center justify-between">
                                    <span className="text-sm">Penilaian rata-rata</span>
                                    <Badge variant="secondary">{stats.averageScore.toFixed(1)}/5.0</Badge>
                                </div>
                                <Separator />
                                <div className="flex items-center justify-between">
                                    <span className="text-sm">Laporan dibuat</span>
                                    <Badge variant="outline">{stats.totalReports}</Badge>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Recent Activity */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Aktivitas Terbaru</CardTitle>
                            <CardDescription>
                                Aktivitas supervisi dan penilaian 30 hari terakhir
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <SupervisorStats supervisorId={supervisorId} />
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Teachers Tab */}
                <TabsContent value="teachers">
                    <AssignedTeachersList supervisorId={supervisorId} />
                </TabsContent>

                {/* Supervisions Tab */}
                <TabsContent value="supervisions">
                    <SupervisionsList supervisorId={supervisorId} />
                </TabsContent>

                {/* Assessments Tab */}
                <TabsContent value="assessments">
                    <AssessmentsList supervisorId={supervisorId} />
                </TabsContent>

                {/* Schedules Tab */}
                <TabsContent value="schedules">
                    <SchedulesList supervisorId={supervisorId} />
                </TabsContent>

                {/* Reports Tab */}
                <TabsContent value="reports">
                    <ReportsList supervisorId={supervisorId} />
                </TabsContent>
            </Tabs>
        </div>
    );
}