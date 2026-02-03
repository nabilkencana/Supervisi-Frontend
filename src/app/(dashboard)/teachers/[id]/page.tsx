'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '../../../lib/store/auth-store';
import { teachersApi } from '../../../lib/api/teachers-api';
import { supervisionsApi } from '../../../lib/api/supervisions-api';
import { assessmentsApi } from '../../../lib/api/assessments-api';
import { schedulesApi } from '../../../lib/api/schedules-api';
import { reportsApi } from '../../../lib/api/reports-api';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Badge } from '../../../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../../../components/ui/avatar';
import { Separator } from '../../../components/ui/separator';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../../../components/ui/table';
import { LoadingSpinner } from '../../../components/shared/loading-spinner';
import { useToast } from '../../../lib/hooks/use-toast';
import {
    ArrowLeft,
    User,
    Mail,
    Phone,
    BookOpen,
    School,
    Calendar,
    FileText,
    TrendingUp,
    Award,
    Clock,
    MapPin,
    Edit,
    Printer,
    Download
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import Link from 'next/link';

export default function TeacherDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuthStore();
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [teacher, setTeacher] = useState<any>(null);
    const [supervisions, setSupervisions] = useState<any[]>([]);
    const [assessments, setAssessments] = useState<any[]>([]);
    const [schedules, setSchedules] = useState<any[]>([]);
    const [reports, setReports] = useState<any[]>([]);
    const [summary, setSummary] = useState<any>(null);

    const teacherId = params.id as string;

    useEffect(() => {
        if (teacherId) {
            fetchTeacherData();
        }
    }, [teacherId]);

    const fetchTeacherData = async () => {
        if (user?.role !== 'TEACHER') {
            console.log('User is not a teacher');
            return;
        }

        try {
            console.log('Fetching teacher data for user ID:', user.id);

            // 1. Gunakan endpoint /me yang khusus untuk teacher
            let teacher;
            try {
                teacher = await teachersApi.getMyProfile();
                console.log('Teacher profile from /me endpoint:', teacher);
            } catch (profileError: any) {
                console.error('Error fetching teacher profile from /me:', profileError);

                // Fallback: coba endpoint /teachers/:id dengan user.id
                console.log('Trying fallback: get teacher by user ID');
                try {
                    teacher = await teachersApi.getById(user.id);
                } catch (fallbackError) {
                    console.error('Fallback also failed:', fallbackError);

                    // Final fallback: gunakan hardcoded ID dari database
                    // Ini hanya untuk testing - HAPUS di production!
                    const hardcodedTeacherId = 'f916f33b-9c96-42a2-98ca-e7f21c6e2a276';
                    console.log('Using hardcoded teacher ID for testing:', hardcodedTeacherId);

                    // Fetch data dengan hardcoded ID
                    await fetchTeacherDataWithId(hardcodedTeacherId);
                    return;
                }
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
            await fetchTeacherDataWithId(teacherId);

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

    // Helper function untuk fetch data dengan teacherId
    const fetchTeacherDataWithId = async (teacherId: string) => {
        try {
            console.log('Fetching data with teacherId:', teacherId);

            const [summary, assessmentsRes, schedulesRes] = await Promise.allSettled([
                assessmentsApi.getTeacherSummary(teacherId),
                assessmentsApi.getAll(0, 1000, { teacherId }),
                schedulesApi.getAll(0, 1000, { teacherId })
            ]);

            // Extract data dari promises
            let averageScore = 0;
            let totalAssessments = 0;
            let totalSchedules = 0;

            if (summary.status === 'fulfilled') {
                const summaryData = summary.value;
                averageScore = summaryData.averageScore || 0;
                console.log('Summary data:', summaryData);
            } else {
                console.error('Error fetching summary:', summary.reason);
            }

            if (assessmentsRes.status === 'fulfilled') {
                const assessmentsData = assessmentsRes.value;
                totalAssessments = assessmentsData.total || 0;
                console.log('Assessments total:', totalAssessments);
            } else {
                console.error('Error fetching assessments:', assessmentsRes.reason);
            }

            if (schedulesRes.status === 'fulfilled') {
                const schedulesData = schedulesRes.value;
                totalSchedules = schedulesData.total || 0;
                console.log('Schedules total:', totalSchedules);
            } else {
                console.error('Error fetching schedules:', schedulesRes.reason);
            }

            // Format average score
            const formattedScore = typeof averageScore === 'number'
                ? parseFloat(averageScore.toFixed(2))
                : 0;

            setStats({
                totalTeachers: 0,
                totalSupervisions: 0,
                totalAssessments,
                totalSchedules,
                pendingSupervisions: 0,
                averageScore: formattedScore,
            });

            // Set recent activities dari summary atau assessments
            if (summary.status === 'fulfilled') {
                const summaryData = summary.value;
                if (summaryData.assessments && Array.isArray(summaryData.assessments)) {
                    const activities = summaryData.assessments.slice(0, 5).map((assessment: any) => ({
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
            } else if (assessmentsRes.status === 'fulfilled') {
                const assessmentsData = assessmentsRes.value;
                if (assessmentsData.data && Array.isArray(assessmentsData.data)) {
                    const activities = assessmentsData.data.slice(0, 5).map((assessment: any) => ({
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
            }

        } catch (error) {
            console.error('Error in fetchTeacherDataWithId:', error);
            throw error;
        }
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    const getScoreColor = (score: number) => {
        if (score >= 4.5) return 'text-green-600';
        if (score >= 3.5) return 'text-blue-600';
        if (score >= 2.5) return 'text-yellow-600';
        return 'text-red-600';
    };

    if (loading) {
        return <LoadingSpinner message="Memuat data guru..." />;
    }

    if (!teacher) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                <div className="text-center">
                    <h2 className="text-2xl font-bold">Guru tidak ditemukan</h2>
                    <p className="text-muted-foreground">Data guru yang Anda cari tidak tersedia</p>
                </div>
                <Link href="/teachers">
                    <Button>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Kembali ke Daftar Guru
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/teachers">
                        <Button variant="outline" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Detail Guru</h1>
                        <p className="text-muted-foreground">
                            Informasi lengkap dan riwayat supervisi
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline">
                        <Printer className="mr-2 h-4 w-4" />
                        Cetak
                    </Button>
                    <Button variant="outline">
                        <Download className="mr-2 h-4 w-4" />
                        Ekspor
                    </Button>
                    {(user?.role === 'ADMIN' || user?.role === 'SUPERVISOR') && (
                        <Button onClick={() => router.push(`/teachers/${teacherId}/edit`)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                        </Button>
                    )}
                </div>
            </div>

            {/* Teacher Profile */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-6">
                        <div className="flex flex-col items-center space-y-4">
                            <Avatar className="h-32 w-32">
                                <AvatarImage src={teacher.user?.profileImage} />
                                <AvatarFallback className="text-2xl">
                                    {getInitials(teacher.user?.name || '')}
                                </AvatarFallback>
                            </Avatar>
                            <div className="text-center">
                                <Badge variant={teacher.user?.isActive ? "default" : "secondary"}>
                                    {teacher.user?.isActive ? 'Aktif' : 'Nonaktif'}
                                </Badge>
                            </div>
                        </div>

                        <div className="flex-1 space-y-4">
                            <div>
                                <h2 className="text-2xl font-bold">{teacher.user?.name}</h2>
                                <p className="text-muted-foreground">{teacher.nip}</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <span>{teacher.user?.email}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Phone className="h-4 w-4 text-muted-foreground" />
                                        <span>{teacher.user?.phone || '-'}</span>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                                        <span>{teacher.subject}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <School className="h-4 w-4 text-muted-foreground" />
                                        <span>{teacher.classroom || 'Tidak ditentukan'}</span>
                                    </div>
                                </div>
                            </div>

                            <Separator />

                            {/* Stats */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <Card>
                                    <CardContent className="pt-6">
                                        <div className="text-center">
                                            <div className="text-2xl font-bold">
                                                {summary?.totalAssessments || 0}
                                            </div>
                                            <p className="text-sm text-muted-foreground">Penilaian</p>
                                        </div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardContent className="pt-6">
                                        <div className="text-center">
                                            <div className={`text-2xl font-bold ${getScoreColor(summary?.averageScore || 0)}`}>
                                                {summary?.averageScore?.toFixed(1) || '0.0'}
                                            </div>
                                            <p className="text-sm text-muted-foreground">Rata-rata</p>
                                        </div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardContent className="pt-6">
                                        <div className="text-center">
                                            <div className="text-2xl font-bold">{supervisions.length}</div>
                                            <p className="text-sm text-muted-foreground">Supervisi</p>
                                        </div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardContent className="pt-6">
                                        <div className="text-center">
                                            <div className="text-2xl font-bold">{schedules.length}</div>
                                            <p className="text-sm text-muted-foreground">Jadwal</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs defaultValue="supervisions" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="supervisions">Supervisi</TabsTrigger>
                    <TabsTrigger value="assessments">Penilaian</TabsTrigger>
                    <TabsTrigger value="schedules">Jadwal</TabsTrigger>
                    <TabsTrigger value="reports">Laporan</TabsTrigger>
                    <TabsTrigger value="analytics">Analisis</TabsTrigger>
                </TabsList>

                {/* Supervisions Tab */}
                <TabsContent value="supervisions">
                    <Card>
                        <CardHeader>
                            <CardTitle>Riwayat Supervisi</CardTitle>
                            <CardDescription>
                                Daftar supervisi yang telah dilakukan
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {supervisions.length === 0 ? (
                                <div className="text-center py-8">
                                    <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500">Belum ada data supervisi</p>
                                </div>
                            ) : (
                                <div className="rounded-md border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Tanggal</TableHead>
                                                <TableHead>Supervisor</TableHead>
                                                <TableHead>Tipe</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead>Catatan</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {supervisions.map((supervision) => (
                                                <TableRow key={supervision.id}>
                                                    <TableCell>
                                                        {format(new Date(supervision.date), 'dd MMM yyyy', { locale: id })}
                                                    </TableCell>
                                                    <TableCell>{supervision.supervisor?.user?.name}</TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline">{supervision.type}</Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant={
                                                            supervision.status === 'COMPLETED' ? 'default' :
                                                                supervision.status === 'PENDING' ? 'secondary' :
                                                                    'destructive'
                                                        }>
                                                            {supervision.status}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="max-w-[200px] truncate">
                                                        {supervision.notes || '-'}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Assessments Tab */}
                <TabsContent value="assessments">
                    <Card>
                        <CardHeader>
                            <CardTitle>Penilaian</CardTitle>
                            <CardDescription>
                                Detail penilaian dari setiap supervisi
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {assessments.length === 0 ? (
                                <div className="text-center py-8">
                                    <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500">Belum ada data penilaian</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="rounded-md border">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Aspek</TableHead>
                                                    <TableHead>Supervisor</TableHead>
                                                    <TableHead>Tanggal</TableHead>
                                                    <TableHead>Skor</TableHead>
                                                    <TableHead>Feedback</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {assessments.map((assessment) => (
                                                    <TableRow key={assessment.id}>
                                                        <TableCell className="font-medium">
                                                            {assessment.aspectName}
                                                        </TableCell>
                                                        <TableCell>
                                                            {assessment.supervision?.supervisor?.user?.name}
                                                        </TableCell>
                                                        <TableCell>
                                                            {format(new Date(assessment.createdAt), 'dd MMM yyyy', { locale: id })}
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className={`flex items-center gap-2 font-medium ${getScoreColor(assessment.score)}`}>
                                                                <Award className="h-4 w-4" />
                                                                <span>{assessment.score}/5</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="max-w-[300px]">
                                                            <p className="truncate">{assessment.feedback || '-'}</p>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>

                                    {/* Summary */}
                                    {summary?.aspectSummary && (
                                        <Card>
                                            <CardHeader>
                                                <CardTitle className="text-lg">Ringkasan Aspek</CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="space-y-3">
                                                    {Object.entries(summary.aspectSummary).map(([aspect, data]: [string, any]) => (
                                                        <div key={aspect} className="flex items-center justify-between">
                                                            <span className="text-sm">{aspect}</span>
                                                            <div className="flex items-center gap-4">
                                                                <div className="w-32 bg-secondary rounded-full h-2">
                                                                    <div
                                                                        className="bg-primary rounded-full h-2"
                                                                        style={{ width: `${(data.average / 5) * 100}%` }}
                                                                    />
                                                                </div>
                                                                <span className="font-medium w-8 text-right">
                                                                    {data.average?.toFixed(1)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Schedules Tab */}
                <TabsContent value="schedules">
                    <Card>
                        <CardHeader>
                            <CardTitle>Jadwal Mendatang</CardTitle>
                            <CardDescription>
                                Jadwal supervisi yang akan datang
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {schedules.length === 0 ? (
                                <div className="text-center py-8">
                                    <Clock className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500">Tidak ada jadwal mendatang</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {schedules.map((schedule) => (
                                        <Card key={schedule.id}>
                                            <CardContent className="pt-6">
                                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                                    <div className="space-y-2">
                                                        <div className="flex items-center gap-3">
                                                            <Calendar className="h-5 w-5 text-muted-foreground" />
                                                            <span className="font-medium">
                                                                {format(new Date(schedule.scheduledDate), 'EEEE, dd MMMM yyyy', { locale: id })}
                                                            </span>
                                                            <Badge variant="outline">
                                                                {format(new Date(schedule.scheduledDate), 'HH:mm', { locale: id })}
                                                            </Badge>
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <MapPin className="h-5 w-5 text-muted-foreground" />
                                                            <span>{schedule.location || 'Tidak ditentukan'}</span>
                                                        </div>
                                                        <p className="text-sm text-muted-foreground">
                                                            {schedule.description}
                                                        </p>
                                                    </div>
                                                    <div className="flex flex-col items-end gap-2">
                                                        <Badge variant={
                                                            schedule.status === 'SCHEDULED' ? 'default' :
                                                                schedule.status === 'IN_PROGRESS' ? 'secondary' :
                                                                    'destructive'
                                                        }>
                                                            {schedule.status.replace('_', ' ')}
                                                        </Badge>
                                                        <div className="text-sm text-muted-foreground">
                                                            Supervisor: {schedule.supervisor?.user?.name}
                                                        </div>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Reports Tab */}
                <TabsContent value="reports">
                    <Card>
                        <CardHeader>
                            <CardTitle>Laporan Supervisi</CardTitle>
                            <CardDescription>
                                Laporan hasil supervisi dan evaluasi
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {reports.length === 0 ? (
                                <div className="text-center py-8">
                                    <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500">Belum ada laporan</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {reports.map((report) => (
                                        <Card key={report.id}>
                                            <CardContent className="pt-6">
                                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                                    <div className="space-y-2">
                                                        <h3 className="font-semibold">{report.title}</h3>
                                                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                                            <div className="flex items-center gap-1">
                                                                <Calendar className="h-4 w-4" />
                                                                <span>Periode: {report.period}</span>
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                <TrendingUp className="h-4 w-4" />
                                                                <span>Rata-rata: {report.averageScore?.toFixed(1) || '-'}</span>
                                                            </div>
                                                        </div>
                                                        <p className="text-sm line-clamp-2">
                                                            {report.content.substring(0, 200)}...
                                                        </p>
                                                    </div>
                                                    <div className="flex flex-col items-end gap-2">
                                                        <Badge variant={
                                                            report.status === 'PUBLISHED' ? 'default' :
                                                                report.status === 'DRAFT' ? 'secondary' :
                                                                    'outline'
                                                        }>
                                                            {report.status}
                                                        </Badge>
                                                        <div className="text-sm text-muted-foreground">
                                                            {format(new Date(report.generatedAt), 'dd MMM yyyy', { locale: id })}
                                                        </div>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Analytics Tab */}
                <TabsContent value="analytics">
                    <Card>
                        <CardHeader>
                            <CardTitle>Analisis Performa</CardTitle>
                            <CardDescription>
                                Grafik dan statistik performa mengajar
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="text-lg">Distribusi Skor</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-3">
                                                {[5, 4, 3, 2, 1].map((score) => {
                                                    const count = assessments.filter(a => a.score === score).length;
                                                    const percentage = assessments.length > 0 ? (count / assessments.length) * 100 : 0;

                                                    return (
                                                        <div key={score} className="space-y-1">
                                                            <div className="flex justify-between text-sm">
                                                                <div className="flex items-center gap-2">
                                                                    <span className="font-medium">{score}</span>
                                                                    <span className="text-muted-foreground">bintang</span>
                                                                </div>
                                                                <span>{count} ({percentage.toFixed(1)}%)</span>
                                                            </div>
                                                            <div className="w-full bg-secondary rounded-full h-2">
                                                                <div
                                                                    className="bg-primary rounded-full h-2"
                                                                    style={{ width: `${percentage}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="text-lg">Trend Perkembangan</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-center py-8">
                                                <TrendingUp className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                                <p className="text-gray-500">Data trend perkembangan akan tampil di sini</p>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">Rekomendasi Pengembangan</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            {summary?.aspectSummary && Object.entries(summary.aspectSummary)
                                                .filter(([_, data]: [string, any]) => data.average < 3.5)
                                                .map(([aspect, data]: [string, any]) => (
                                                    <div key={aspect} className="p-3 border rounded-lg">
                                                        <div className="flex justify-between items-center mb-2">
                                                            <span className="font-medium">{aspect}</span>
                                                            <Badge variant="destructive">
                                                                Perlu Perbaikan ({data.average?.toFixed(1)}/5)
                                                            </Badge>
                                                        </div>
                                                        <p className="text-sm text-muted-foreground">
                                                            Saran: Fokus pada peningkatan {aspect.toLowerCase()} melalui pelatihan dan praktek.
                                                        </p>
                                                    </div>
                                                ))
                                            }

                                            {summary?.aspectSummary && Object.entries(summary.aspectSummary)
                                                .filter(([_, data]: [string, any]) => data.average >= 4.5)
                                                .map(([aspect, data]: [string, any]) => (
                                                    <div key={aspect} className="p-3 border rounded-lg">
                                                        <div className="flex justify-between items-center mb-2">
                                                            <span className="font-medium">{aspect}</span>
                                                            <Badge variant="default">
                                                                Sangat Baik ({data.average?.toFixed(1)}/5)
                                                            </Badge>
                                                        </div>
                                                        <p className="text-sm text-muted-foreground">
                                                            Keunggulan: {aspect} merupakan aspek terkuat. Dapat menjadi mentor untuk guru lain.
                                                        </p>
                                                    </div>
                                                ))
                                            }
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}

function setStats(arg0: { totalTeachers: number; totalSupervisions: number; totalAssessments: number; totalSchedules: number; pendingSupervisions: number; averageScore: number; }) {
    throw new Error('Function not implemented.');
}
function setRecentActivities(activities: any) {
    throw new Error('Function not implemented.');
}

