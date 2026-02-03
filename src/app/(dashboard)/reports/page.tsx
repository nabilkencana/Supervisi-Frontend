'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../lib/store/auth-store';
import { reportsApi } from '../../lib/api/reports-api';
import { teachersApi } from '../../lib/api/teachers-api';
import { Report } from '../../lib/types';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../../components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '../../components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../../components/ui/select';
import { Badge } from '../../components/ui/badge';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Pagination } from '../../components/shared/pagination';
import { SearchFilter } from '../../components/shared/search-filter';
import { LoadingSpinner } from '../../components/shared/loading-spinner';
import { EmptyState } from '../../components/shared/empty-state';
import { useToast } from '../../lib/hooks/use-toast';
import {
    Plus,
    MoreVertical,
    Eye,
    Edit,
    Trash2,
    FileText,
    Filter,
    Download,
    BarChart3,
    Printer,
    Send,
    Archive,
    Calendar,
    User,
    TrendingUp
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { ReportForm } from '../../components/reports/report-form';

const statusColors: Record<string, string> = {
    DRAFT: 'bg-gray-100 text-gray-800',
    PUBLISHED: 'bg-green-100 text-green-800',
    ARCHIVED: 'bg-purple-100 text-purple-800',
};

export default function ReportsPage() {
    const router = useRouter();
    const { user } = useAuthStore();
    const { toast } = useToast();
    const [reports, setReports] = useState<Report[]>([]);
    const [loading, setLoading] = useState(true);
    const [hasFetched, setHasFetched] = useState(false); // Tambah state ini
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [generateDialogOpen, setGenerateDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);
    const [statusFilter, setStatusFilter] = useState('');
    const [periodFilter, setPeriodFilter] = useState('');
    const [teacherFilter, setTeacherFilter] = useState('');
    const [stats, setStats] = useState<any>(null);
    const [teachers, setTeachers] = useState<any[]>([]);

    const itemsPerPage = 10;

    useEffect(() => {
        // Cek apakah user sudah terautentikasi
        if (!user) {
            return; // Tunggu sampai user tersedia
        }

        fetchReports();
        fetchTeachers();
        if (user?.role === 'SUPERVISOR' || user?.role === 'ADMIN') {
            fetchStats();
        }
    }, [page, search, statusFilter, periodFilter, teacherFilter, user]);

    const fetchReports = async () => {
        try {
            setLoading(true);
            const skip = (page - 1) * itemsPerPage;

            const filters: any = {};
            if (statusFilter && statusFilter !== 'all') filters.status = statusFilter;
            if (periodFilter && periodFilter !== 'all') filters.period = periodFilter;
            if (teacherFilter && teacherFilter !== 'all') filters.teacherId = teacherFilter;

            if (user?.role === 'SUPERVISOR') {
                filters.supervisorId = user.id;
            } else if (user?.role === 'TEACHER') {
                filters.teacherId = user.id;
            }

            const response = await reportsApi.getAll(skip, itemsPerPage, filters);

            // Pastikan response.data selalu array
            setReports(response?.data || []);
            setTotal(response?.total || 0);
            setHasFetched(true); // Setelah berhasil fetch
        } catch (error) {
            console.error('Error fetching reports:', error);
            toast({
                title: 'Error',
                description: 'Gagal memuat data laporan',
                variant: 'destructive',
            });
            setReports([]); // Set array kosong jika error
            setTotal(0);
        } finally {
            setLoading(false);
        }
    };

    const fetchTeachers = async () => {
        try {
            const response = await teachersApi.getAll(0, 100);
            setTeachers(response?.data || []); // Pastikan selalu array
        } catch (error) {
            console.error('Error fetching teachers:', error);
            setTeachers([]); // Set array kosong jika error
        }
    };

    const fetchStats = async () => {
        try {
            const statsData = await reportsApi.getStats(user?.id || '');
            setStats(statsData || null);
        } catch (error) {
            console.error('Error fetching stats:', error);
            setStats(null);
        }
    };

    const handleSearch = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    const handleView = (report: Report) => {
        router.push(`/reports/${report.id}`);
    };

    const handleEdit = (report: Report) => {
        setSelectedReport(report);
        setDialogOpen(true);
    };

    const handleDelete = async (report: Report) => {
        try {
            await reportsApi.delete(report.id);
            toast({
                title: 'Berhasil',
                description: 'Laporan berhasil dihapus',
            });
            fetchReports();
            setDeleteDialogOpen(false);
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Gagal menghapus laporan',
                variant: 'destructive',
            });
        }
    };

    const handleStatusUpdate = async (report: Report, status: string) => {
        try {
            await reportsApi.updateStatus(report.id, status);
            toast({
                title: 'Berhasil',
                description: `Status laporan berhasil diubah menjadi ${status}`,
            });
            fetchReports();
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Gagal mengubah status laporan',
                variant: 'destructive',
            });
        }
    };

    const handleGenerateReport = async (teacherId: string, period: string, title: string) => {
        try {
            await reportsApi.generate({
                teacherId,
                period,
                title,
            });
            toast({
                title: 'Berhasil',
                description: 'Laporan berhasil dibuat secara otomatis',
            });
            setGenerateDialogOpen(false);
            fetchReports();
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Gagal membuat laporan',
                variant: 'destructive',
            });
        }
    };

    const handleFormSuccess = () => {
        setDialogOpen(false);
        setSelectedReport(null);
        fetchReports();
    };

    const generatePeriods = () => {
        const periods = [];
        const currentYear = new Date().getFullYear();
        for (let year = currentYear; year >= currentYear - 2; year--) {
            for (let month = 12; month >= 1; month--) {
                periods.push(`${year}-${month.toString().padStart(2, '0')}`);
            }
        }
        return periods;
    };

    // Perbaiki kondisi loading
    if (loading && !hasFetched) {
        return <LoadingSpinner message="Memuat data laporan..." />;
    }

    // Tambahkan pengecekan jika user belum terautentikasi
    if (!user) {
        return <LoadingSpinner message="Memuat..." />;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Laporan Supervisi</h1>
                    <p className="text-muted-foreground">
                        Kelola laporan hasil supervisi dan evaluasi
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <SearchFilter
                        value={search}
                        onChange={handleSearch}
                        placeholder="Cari laporan..."
                    />
                    <Button variant="outline" size="icon">
                        <Filter className="h-4 w-4" />
                    </Button>
                    {(user?.role === 'SUPERVISOR' || user?.role === 'ADMIN') && (
                        <>
                            <Button
                                variant="outline"
                                onClick={() => setGenerateDialogOpen(true)}
                            >
                                <BarChart3 className="mr-2 h-4 w-4" />
                                Generate
                            </Button>
                            <Button onClick={() => setDialogOpen(true)}>
                                <Plus className="mr-2 h-4 w-4" />
                                Buat Laporan
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* Stats */}
            {(user?.role === 'SUPERVISOR' || user?.role === 'ADMIN') && stats && (
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <div className="text-3xl font-bold">{stats.total || 0}</div>
                                <p className="text-sm text-muted-foreground">Total Laporan</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <div className="text-3xl font-bold">{stats.byStatus?.DRAFT || 0}</div>
                                <p className="text-sm text-muted-foreground">Draft</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <div className="text-3xl font-bold">{stats.byStatus?.PUBLISHED || 0}</div>
                                <p className="text-sm text-muted-foreground">Published</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <div className="text-3xl font-bold">
                                    {stats.averageScore ? stats.averageScore.toFixed(1) : '0.0'}
                                </div>
                                <p className="text-sm text-muted-foreground">Rata-rata Skor</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="status">Filter Status</Label>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Semua Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Status</SelectItem>
                                    <SelectItem value="DRAFT">Draft</SelectItem>
                                    <SelectItem value="PUBLISHED">Published</SelectItem>
                                    <SelectItem value="ARCHIVED">Archived</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="period">Filter Periode</Label>
                            <Select value={periodFilter} onValueChange={setPeriodFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Semua Periode" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Periode</SelectItem>
                                    {generatePeriods().map((period) => (
                                        <SelectItem key={period} value={period}>
                                            {period}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="teacher">Filter Guru</Label>
                            <Select value={teacherFilter} onValueChange={setTeacherFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Semua Guru" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Guru</SelectItem>
                                    {/* Perbaiki dengan optional chaining */}
                                    {teachers && teachers.length > 0 && teachers.map((teacher) => (
                                        <SelectItem key={teacher.id} value={teacher.id}>
                                            {teacher.user?.name || `Guru ${teacher.id}`}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Daftar Laporan</CardTitle>
                </CardHeader>
                <CardContent>
                    {/* Perbaiki kondisi empty state */}
                    {(!reports || reports.length === 0) ? (
                        <EmptyState
                            icon={FileText}
                            title="Belum ada laporan"
                            description={
                                user?.role === 'SUPERVISOR'
                                    ? "Buat laporan baru untuk memulai"
                                    : "Belum ada laporan yang tersedia untuk Anda"
                            }
                            action={
                                (user?.role === 'SUPERVISOR' || user?.role === 'ADMIN') && (
                                    <Button onClick={() => setDialogOpen(true)}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Buat Laporan
                                    </Button>
                                )
                            }
                        />
                    ) : (
                        <>
                            <div className="rounded-md border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Judul</TableHead>
                                            <TableHead>Guru</TableHead>
                                            <TableHead>Supervisor</TableHead>
                                            <TableHead>Periode</TableHead>
                                            <TableHead>Rata-rata</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {reports.map((report) => {
                                            // Temukan data guru berdasarkan teacherId
                                            const teacherData = teachers.find(t => t.id === report.teacherId);

                                            return (
                                                <TableRow key={report.id}>
                                                    <TableCell className="font-medium">
                                                        <div className="space-y-1">
                                                            <div>{report.title || 'Laporan tanpa judul'}</div>
                                                            <div className="text-sm text-muted-foreground">
                                                                {report.generatedAt ?
                                                                    format(new Date(report.generatedAt), 'dd MMM yyyy', { locale: id })
                                                                    : '-'
                                                                }
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <User className="h-4 w-4 text-muted-foreground" />
                                                            <span>
                                                                {teacherData?.user?.name || `Guru ${report.teacherId}`}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <User className="h-4 w-4 text-muted-foreground" />
                                                            <span>{report.supervisor?.user?.name || 'Supervisor tidak tersedia'}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <Calendar className="h-4 w-4 text-muted-foreground" />
                                                            <span>{report.period || '-'}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {report.averageScore ? (
                                                            <div className="flex items-center gap-2">
                                                                <TrendingUp className="h-4 w-4 text-green-600" />
                                                                <span className="font-medium">
                                                                    {report.averageScore.toFixed(1)}
                                                                </span>
                                                                <span className="text-sm text-muted-foreground">/5.0</span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-sm text-muted-foreground">-</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge className={statusColors[report.status || 'DRAFT']}>
                                                            {report.status || 'DRAFT'}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="icon">
                                                                    <MoreVertical className="h-4 w-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                                                                <DropdownMenuItem onClick={() => handleView(report)}>
                                                                    <Eye className="mr-2 h-4 w-4" />
                                                                    Lihat
                                                                </DropdownMenuItem>
                                                                {(user?.role === 'SUPERVISOR' || user?.role === 'ADMIN') && (
                                                                    <>
                                                                        <DropdownMenuItem onClick={() => handleEdit(report)}>
                                                                            <Edit className="mr-2 h-4 w-4" />
                                                                            Edit
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuItem onClick={() => window.print()}>
                                                                            <Printer className="mr-2 h-4 w-4" />
                                                                            Cetak
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuItem>
                                                                            <Download className="mr-2 h-4 w-4" />
                                                                            Download
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuSeparator />
                                                                        <DropdownMenuItem
                                                                            onClick={() => handleStatusUpdate(report, 'PUBLISHED')}
                                                                            disabled={report.status === 'PUBLISHED'}
                                                                        >
                                                                            <Send className="mr-2 h-4 w-4" />
                                                                            Publish
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuItem
                                                                            onClick={() => handleStatusUpdate(report, 'ARCHIVED')}
                                                                            disabled={report.status === 'ARCHIVED'}
                                                                        >
                                                                            <Archive className="mr-2 h-4 w-4" />
                                                                            Archive
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuSeparator />
                                                                        <DropdownMenuItem
                                                                            className="text-red-600"
                                                                            onClick={() => {
                                                                                setSelectedReport(report);
                                                                                setDeleteDialogOpen(true);
                                                                            }}
                                                                        >
                                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                                            Hapus
                                                                        </DropdownMenuItem>
                                                                    </>
                                                                )}
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>

                            <div className="mt-4">
                                <Pagination
                                    currentPage={page}
                                    totalPages={Math.ceil(total / itemsPerPage)}
                                    onPageChange={setPage}
                                    totalItems={total}
                                    itemsPerPage={itemsPerPage}
                                />
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Create/Edit Report Dialog */}
            <ReportForm
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                report={selectedReport}
                onSuccess={handleFormSuccess}
            />

            {/* Generate Report Dialog */}
            <Dialog open={generateDialogOpen} onOpenChange={setGenerateDialogOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Generate Laporan Otomatis</DialogTitle>
                        <DialogDescription>
                            Buat laporan secara otomatis berdasarkan data penilaian
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="teacher">Guru</Label>
                            <Select>
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih guru" />
                                </SelectTrigger>
                                <SelectContent>
                                    {/* Perbaiki dengan optional chaining */}
                                    {teachers && teachers.length > 0 ? (
                                        teachers.map((teacher) => (
                                            <SelectItem key={teacher.id} value={teacher.id}>
                                                {teacher.user?.name || `Guru ${teacher.id}`} - {teacher.subject || 'Mata Pelajaran'}
                                            </SelectItem>
                                        ))
                                    ) : (
                                        <SelectItem value="none" disabled>
                                            Tidak ada data guru
                                        </SelectItem>
                                    )}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="period">Periode</Label>
                            <Select>
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih periode" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Periode</SelectItem>
                                    {generatePeriods().slice(0, 12).map((period) => (
                                        <SelectItem key={period} value={period}>
                                            {period}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="title">Judul Laporan</Label>
                            <Input
                                id="title"
                                placeholder="Contoh: Laporan Supervisi Semester 1 2024"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setGenerateDialogOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            onClick={() => {
                                toast({
                                    title: 'Info',
                                    description: 'Fitur generate laporan sedang dalam pengembangan',
                                });
                            }}
                        >
                            Generate
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle>Hapus Laporan</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus laporan ini? Tindakan ini tidak dapat dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeleteDialogOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => selectedReport && handleDelete(selectedReport)}
                        >
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}