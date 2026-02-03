'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '../../../lib/store/auth-store';
import { supervisionsApi } from '../../../lib/api/supervisions-api';
import { assessmentsApi } from '../../../lib/api/assessments-api';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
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
    Calendar,
    MapPin,
    FileText,
    Award,
    Edit,
    Trash2,
    CheckCircle,
    XCircle,
    Clock,
    Users,
    Star
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import Link from 'next/link';

export default function SupervisionDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuthStore();
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [supervision, setSupervision] = useState<any>(null);
    const [assessments, setAssessments] = useState<any[]>([]);
    const [averageScore, setAverageScore] = useState(0);

    const supervisionId = params.id as string;

    useEffect(() => {
        if (supervisionId) {
            fetchSupervisionData();
        }
    }, [supervisionId]);

    const fetchSupervisionData = async () => {
        try {
            setLoading(true);

            const [supervisionRes, assessmentsRes] = await Promise.all([
                supervisionsApi.getById(supervisionId),
                assessmentsApi.getBySupervision(supervisionId)
            ]);

            setSupervision(supervisionRes);
            setAssessments(assessmentsRes);

            // Calculate average score
            if (assessmentsRes.length > 0) {
                const total = assessmentsRes.reduce((sum, a) => sum + a.score, 0);
                setAverageScore(total / assessmentsRes.length);
            }
        } catch (error) {
            console.error('Error fetching supervision data:', error);
            toast({
                title: 'Error',
                description: 'Gagal memuat data supervisi',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (status: string) => {
        try {
            await supervisionsApi.updateStatus(supervisionId, status);
            toast({
                title: 'Berhasil',
                description: `Status berhasil diubah menjadi ${status}`,
            });
            fetchSupervisionData();
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Gagal mengubah status',
                variant: 'destructive',
            });
        }
    };

    const handleDelete = async () => {
        if (!confirm('Apakah Anda yakin ingin menghapus supervisi ini?')) {
            return;
        }

        try {
            await supervisionsApi.delete(supervisionId);
            toast({
                title: 'Berhasil',
                description: 'Supervisi berhasil dihapus',
            });
            router.push('/supervisions');
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Gagal menghapus supervisi',
                variant: 'destructive',
            });
        }
    };

    const getStatusColor = (status: string) => {
        const colors = {
            PENDING: 'bg-yellow-100 text-yellow-800',
            COMPLETED: 'bg-green-100 text-green-800',
            RESCHEDULED: 'bg-blue-100 text-blue-800',
            CANCELLED: 'bg-red-100 text-red-800',
        };
        return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
    };

    const getTypeColor = (type: string) => {
        const colors = {
            OFFLINE: 'bg-gray-100 text-gray-800',
            ONLINE: 'bg-blue-100 text-blue-800',
            HYBRID: 'bg-purple-100 text-purple-800',
        };
        return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
    };

    if (loading) {
        return <LoadingSpinner message="Memuat data supervisi..." />;
    }

    if (!supervision) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                <div className="text-center">
                    <h2 className="text-2xl font-bold">Supervisi tidak ditemukan</h2>
                    <p className="text-muted-foreground">Data supervisi yang Anda cari tidak tersedia</p>
                </div>
                <Link href="/supervisions">
                    <Button>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Kembali ke Daftar Supervisi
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
                    <Link href="/supervisions">
                        <Button variant="outline" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Detail Supervisi</h1>
                        <p className="text-muted-foreground">
                            Informasi lengkap supervisi dan penilaian
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {(user?.role === 'ADMIN' || user?.role === 'SUPERVISOR') && (
                        <>
                            <Button
                                variant="outline"
                                onClick={() => router.push(`/supervisions/${supervisionId}/edit`)}
                            >
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                            </Button>
                            <Button variant="destructive" onClick={handleDelete}>
                                <Trash2 className="mr-2 h-4 w-4" />
                                Hapus
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* Supervision Info */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Basic Info */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>Informasi Supervisi</CardTitle>
                                <div className="flex items-center gap-2">
                                    <Badge className={getTypeColor(supervision.type)}>
                                        {supervision.type}
                                    </Badge>
                                    <Badge className={getStatusColor(supervision.status)}>
                                        {supervision.status}
                                    </Badge>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-5 w-5 text-muted-foreground" />
                                        <span className="font-medium">Tanggal</span>
                                    </div>
                                    <p className="text-lg">
                                        {format(new Date(supervision.date), 'EEEE, dd MMMM yyyy', { locale: id })}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {format(new Date(supervision.date), 'HH:mm', { locale: id })} WIB
                                    </p>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Clock className="h-5 w-5 text-muted-foreground" />
                                        <span className="font-medium">Durasi</span>
                                    </div>
                                    <p className="text-lg">60-90 menit</p>
                                    <p className="text-sm text-muted-foreground">Estimasi waktu</p>
                                </div>
                            </div>

                            <Separator />

                            <div className="space-y-4">
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <Users className="h-5 w-5 text-muted-foreground" />
                                        <span className="font-medium">Peserta</span>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="p-3 border rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                                    <User className="h-5 w-5 text-primary" />
                                                </div>
                                                <div>
                                                    <p className="font-medium">Supervisor</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {supervision.supervisor?.user?.name}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="p-3 border rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                                                    <User className="h-5 w-5 text-green-600" />
                                                </div>
                                                <div>
                                                    <p className="font-medium">Guru</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {supervision.teacher?.user?.name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {supervision.teacher?.subject} • {supervision.teacher?.classroom}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {supervision.notes && (
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <FileText className="h-5 w-5 text-muted-foreground" />
                                            <span className="font-medium">Catatan</span>
                                        </div>
                                        <p className="text-sm whitespace-pre-line">{supervision.notes}</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Assessments */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Penilaian</CardTitle>
                            <CardDescription>
                                Detail penilaian dari supervisi ini
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {assessments.length === 0 ? (
                                <div className="text-center py-8">
                                    <Award className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500">Belum ada penilaian</p>
                                    <p className="text-sm text-gray-400 mt-2">
                                        Tambahkan penilaian untuk supervisi ini
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="rounded-md border">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Aspek Penilaian</TableHead>
                                                    <TableHead>Skor</TableHead>
                                                    <TableHead>Feedback</TableHead>
                                                    {(user?.role === 'ADMIN' || user?.role === 'SUPERVISOR') && (
                                                        <TableHead className="text-right">Aksi</TableHead>
                                                    )}
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {assessments.map((assessment) => (
                                                    <TableRow key={assessment.id}>
                                                        <TableCell className="font-medium">
                                                            {assessment.aspectName}
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-2">
                                                                <div className="flex">
                                                                    {[...Array(5)].map((_, i) => (
                                                                        <Star
                                                                            key={i}
                                                                            className={`h-4 w-4 ${i < assessment.score
                                                                                    ? 'text-yellow-500 fill-yellow-500'
                                                                                    : 'text-gray-300'
                                                                                }`}
                                                                        />
                                                                    ))}
                                                                </div>
                                                                <span className="font-medium">{assessment.score}/5</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <p className="text-sm">{assessment.feedback || '-'}</p>
                                                        </TableCell>
                                                        {(user?.role === 'ADMIN' || user?.role === 'SUPERVISOR') && (
                                                            <TableCell className="text-right">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => router.push(`/assessments/${assessment.id}/edit`)}
                                                                >
                                                                    Edit
                                                                </Button>
                                                            </TableCell>
                                                        )}
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>

                                    {/* Summary */}
                                    <div className="grid grid-cols-3 gap-4">
                                        <Card>
                                            <CardContent className="pt-6">
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold">{assessments.length}</div>
                                                    <p className="text-sm text-muted-foreground">Total Aspek</p>
                                                </div>
                                            </CardContent>
                                        </Card>
                                        <Card>
                                            <CardContent className="pt-6">
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-blue-600">
                                                        {averageScore.toFixed(1)}
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">Rata-rata</p>
                                                </div>
                                            </CardContent>
                                        </Card>
                                        <Card>
                                            <CardContent className="pt-6">
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold">
                                                        {Math.max(...assessments.map(a => a.score))}
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">Skor Tertinggi</p>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column - Actions & Summary */}
                <div className="space-y-6">
                    {/* Quick Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Aksi Cepat</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {(user?.role === 'ADMIN' || user?.role === 'SUPERVISOR') && (
                                <>
                                    {supervision.status === 'PENDING' && (
                                        <>
                                            <Button
                                                className="w-full justify-start"
                                                onClick={() => handleStatusUpdate('COMPLETED')}
                                            >
                                                <CheckCircle className="mr-2 h-4 w-4" />
                                                Tandai Selesai
                                            </Button>
                                            <Button
                                                variant="outline"
                                                className="w-full justify-start"
                                                onClick={() => handleStatusUpdate('RESCHEDULED')}
                                            >
                                                <Calendar className="mr-2 h-4 w-4" />
                                                Reschedule
                                            </Button>
                                            <Button
                                                variant="outline"
                                                className="w-full justify-start text-red-600"
                                                onClick={() => handleStatusUpdate('CANCELLED')}
                                            >
                                                <XCircle className="mr-2 h-4 w-4" />
                                                Batalkan
                                            </Button>
                                        </>
                                    )}

                                    <Button
                                        variant="outline"
                                        className="w-full justify-start"
                                        onClick={() => router.push(`/assessments/create?supervisionId=${supervisionId}`)}
                                    >
                                        <Award className="mr-2 h-4 w-4" />
                                        Tambah Penilaian
                                    </Button>

                                    <Button
                                        variant="outline"
                                        className="w-full justify-start"
                                        onClick={() => router.push(`/reports/create?teacherId=${supervision.teacherId}`)}
                                    >
                                        <FileText className="mr-2 h-4 w-4" />
                                        Buat Laporan
                                    </Button>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    {/* Status Timeline */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Timeline Status</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                        <Calendar className="h-4 w-4 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-medium">Dibuat</p>
                                        <p className="text-sm text-muted-foreground">
                                            {format(new Date(supervision.createdAt), 'dd MMM yyyy HH:mm', { locale: id })}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="h-8 w-8 rounded-full bg-yellow-100 flex items-center justify-center">
                                        <Clock className="h-4 w-4 text-yellow-600" />
                                    </div>
                                    <div>
                                        <p className="font-medium">Pending</p>
                                        <p className="text-sm text-muted-foreground">
                                            Menunggu pelaksanaan
                                        </p>
                                    </div>
                                </div>

                                {supervision.status === 'COMPLETED' && (
                                    <div className="flex items-start gap-3">
                                        <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                                            <CheckCircle className="h-4 w-4 text-green-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium">Selesai</p>
                                            <p className="text-sm text-muted-foreground">
                                                Telah dilaksanakan
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Related Data */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Data Terkait</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                onClick={() => router.push(`/teachers/${supervision.teacherId}`)}
                            >
                                <User className="mr-2 h-4 w-4" />
                                Profil Guru
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                onClick={() => router.push(`/supervisors/${supervision.supervisorId}`)}
                            >
                                <User className="mr-2 h-4 w-4" />
                                Profil Supervisor
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                onClick={() => router.push(`/reports?teacherId=${supervision.teacherId}`)}
                            >
                                <FileText className="mr-2 h-4 w-4" />
                                Laporan Guru
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}