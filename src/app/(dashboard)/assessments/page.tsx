'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../lib/store/auth-store';
import { assessmentsApi } from '../../lib/api/assessments-api';
import { supervisionsApi } from '../../lib/api/supervisions-api';
import { Assessment, Supervision } from '../../lib/types';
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
    Search,
    BarChart3,
    Star,
    User,
    Calendar,
    Download
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function AssessmentsPage() {
    const router = useRouter();
    const { user } = useAuthStore();
    const { toast } = useToast();
    const [assessments, setAssessments] = useState<Assessment[]>([]);
    const [supervisions, setSupervisions] = useState<Supervision[]>([]);
    const [loading, setLoading] = useState(true);
    const [supervisionsLoading, setSupervisionsLoading] = useState(false); // State untuk loading supervisions
    const [hasFetched, setHasFetched] = useState(false); // Tambah state ini
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedAssessment, setSelectedAssessment] = useState<Assessment | null>(null);
    const [teacherFilter, setTeacherFilter] = useState('');
    const [supervisionFilter, setSupervisionFilter] = useState('');
    const [showSummary, setShowSummary] = useState(false);
    const [teacherSummary, setTeacherSummary] = useState<any>(null);

    const itemsPerPage = 10;

    useEffect(() => {
        // Cek apakah user sudah terautentikasi
        if (!user) {
            return; // Tunggu sampai user tersedia
        }

        fetchAssessments();

        if (user?.role === 'SUPERVISOR' || user?.role === 'ADMIN') {
            fetchSupervisions();
        }
    }, [page, search, teacherFilter, supervisionFilter, user]);

    const fetchAssessments = async () => {
        try {
            setLoading(true);
            const skip = (page - 1) * itemsPerPage;

            const filters: any = {};
            if (teacherFilter && teacherFilter !== 'all') filters.teacherId = teacherFilter;
            if (supervisionFilter && supervisionFilter !== 'all') filters.supervisionId = supervisionFilter;

            if (user?.role === 'SUPERVISOR') {
                filters.supervisorId = user.id;
            } else if (user?.role === 'TEACHER') {
                filters.teacherId = user.id;
            }

            const response = await assessmentsApi.getAll(skip, itemsPerPage, filters);

            // Pastikan response.data selalu array
            setAssessments(response?.data || []);
            setTotal(response?.total || 0);
            setHasFetched(true); // Setelah berhasil fetch
        } catch (error) {
            console.error('Error fetching assessments:', error);
            toast({
                title: 'Error',
                description: 'Gagal memuat data penilaian',
                variant: 'destructive',
            });
            setAssessments([]); // Set array kosong jika error
            setTotal(0);
        } finally {
            setLoading(false);
        }
    };

    const fetchSupervisions = async () => {
        try {
            setSupervisionsLoading(true);
            const response = await supervisionsApi.getAll(0, 100);
            setSupervisions(response?.data || []); // Pastikan selalu array
        } catch (error) {
            console.error('Error fetching supervisions:', error);
            setSupervisions([]); // Set array kosong jika error
        } finally {
            setSupervisionsLoading(false);
        }
    };

    const fetchTeacherSummary = async (teacherId: string) => {
        try {
            const summary = await assessmentsApi.getTeacherSummary(teacherId);
            setTeacherSummary(summary);
            setShowSummary(true);
        } catch (error) {
            console.error('Error fetching teacher summary:', error);
            toast({
                title: 'Error',
                description: 'Gagal memuat ringkasan guru',
                variant: 'destructive',
            });
        }
    };

    const handleSearch = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    const handleView = (assessment: Assessment) => {
        router.push(`/assessments/${assessment.id}`);
    };

    const handleEdit = (assessment: Assessment) => {
        setSelectedAssessment(assessment);
        setDialogOpen(true);
    };

    const handleDelete = async (assessment: Assessment) => {
        try {
            await assessmentsApi.delete(assessment.id);
            toast({
                title: 'Berhasil',
                description: 'Penilaian berhasil dihapus',
            });
            fetchAssessments();
            setDeleteDialogOpen(false);
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Gagal menghapus penilaian',
                variant: 'destructive',
            });
        }
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedAssessment) return;

        const formData = new FormData(e.target as HTMLFormElement);
        const data = {
            score: parseInt(formData.get('score') as string),
            feedback: formData.get('feedback') as string,
        };

        try {
            await assessmentsApi.update(selectedAssessment.id, data);
            toast({
                title: 'Berhasil',
                description: 'Penilaian berhasil diperbarui',
            });
            setDialogOpen(false);
            fetchAssessments();
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Gagal memperbarui penilaian',
                variant: 'destructive',
            });
        }
    };

    const getScoreColor = (score: number) => {
        if (score >= 4.5) return 'bg-green-100 text-green-800';
        if (score >= 3.5) return 'bg-blue-100 text-blue-800';
        if (score >= 2.5) return 'bg-yellow-100 text-yellow-800';
        return 'bg-red-100 text-red-800';
    };

    const getScoreStars = (score: number) => {
        const roundedScore = Math.round(score);
        return '★'.repeat(roundedScore) + '☆'.repeat(5 - roundedScore);
    };

    // Perbaiki kondisi loading
    if (loading && !hasFetched) {
        return <LoadingSpinner message="Memuat data penilaian..." />;
    }

    // Tambahkan pengecekan jika user belum terautentikasi
    if (!user) {
        return <LoadingSpinner message="Memuat..." />;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Data Penilaian</h1>
                    <p className="text-muted-foreground">
                        Kelola penilaian hasil supervisi pengajaran
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <SearchFilter
                        value={search}
                        onChange={handleSearch}
                        placeholder="Cari penilaian..."
                    />
                    <Button variant="outline" size="icon">
                        <Filter className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon">
                        <Download className="h-4 w-4" />
                    </Button>
                    {(user?.role === 'SUPERVISOR' || user?.role === 'ADMIN') && (
                        <Button onClick={() => router.push('/assessments/create')}>
                            <Plus className="mr-2 h-4 w-4" />
                            Buat Penilaian
                        </Button>
                    )}
                </div>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="teacher">Filter Guru</Label>
                            <Select value={teacherFilter} onValueChange={setTeacherFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Semua Guru" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Guru</SelectItem>
                                    {/* Teacher options will be populated dynamically */}
                                    {/* Jika tidak ada guru, tambahkan option disabled dengan value bukan string kosong */}
                                    <SelectItem value="no-teachers" disabled>
                                        Tidak ada data guru
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="supervision">Filter Supervisi</Label>
                            <Select value={supervisionFilter} onValueChange={setSupervisionFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Semua Supervisi" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Supervisi</SelectItem>
                                    {/* Perbaiki dengan optional chaining */}
                                    {supervisions && supervisions.length > 0 ? (
                                        supervisions.map((supervision) => (
                                            <SelectItem key={supervision.id} value={supervision.id}>
                                                {supervision.date ?
                                                    `${format(new Date(supervision.date), 'dd MMM yyyy')} - ${supervision.teacher?.user?.name || 'Tanpa Nama'}`
                                                    : `Supervisi ${supervision.id}`
                                                }
                                            </SelectItem>
                                        ))
                                    ) : (
                                        <SelectItem value="none" disabled>
                                            {supervisionsLoading ? 'Memuat...' : 'Tidak ada supervisi'}
                                        </SelectItem>
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="summary">Ringkasan Guru</Label>
                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={() => {
                                    if (teacherFilter && teacherFilter !== 'all') {
                                        fetchTeacherSummary(teacherFilter);
                                    } else {
                                        toast({
                                            title: 'Peringatan',
                                            description: 'Pilih guru terlebih dahulu (bukan "Semua Guru")',
                                            variant: 'destructive',
                                        });
                                    }
                                }}
                                disabled={!teacherFilter || teacherFilter === 'all'}
                            >
                                <BarChart3 className="mr-2 h-4 w-4" />
                                Lihat Ringkasan
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Teacher Summary Dialog */}
            <Dialog open={showSummary} onOpenChange={setShowSummary}>
                <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle>Ringkasan Penilaian Guru</DialogTitle>
                        <DialogDescription>
                            Statistik dan performa penilaian guru
                        </DialogDescription>
                    </DialogHeader>
                    {teacherSummary && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-3 gap-4">
                                <Card>
                                    <CardContent className="pt-6">
                                        <div className="text-center">
                                            <div className="text-3xl font-bold">
                                                {teacherSummary.averageScore?.toFixed(1) || '0.0'}
                                            </div>
                                            <p className="text-sm text-muted-foreground">Rata-rata</p>
                                        </div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardContent className="pt-6">
                                        <div className="text-center">
                                            <div className="text-3xl font-bold">
                                                {teacherSummary.totalAssessments || 0}
                                            </div>
                                            <p className="text-sm text-muted-foreground">Total Penilaian</p>
                                        </div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardContent className="pt-6">
                                        <div className="text-center">
                                            <div className="text-3xl font-bold">
                                                {Math.max(...(teacherSummary.assessments?.map((a: any) => a.score) || [0]))}
                                            </div>
                                            <p className="text-sm text-muted-foreground">Skor Tertinggi</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {teacherSummary.aspectSummary && (
                                <div>
                                    <h4 className="font-medium mb-2">Rincian Aspek</h4>
                                    <div className="space-y-2">
                                        {Object.entries(teacherSummary.aspectSummary).map(([aspect, data]: [string, any]) => (
                                            <div key={aspect} className="flex items-center justify-between p-2 border rounded">
                                                <span>{aspect}</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium">{data.average?.toFixed(1) || '0.0'}</span>
                                                    <div className="flex">
                                                        {getScoreStars(Math.round(data.average || 0))}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <Card>
                <CardHeader>
                    <CardTitle>Daftar Penilaian</CardTitle>
                </CardHeader>
                <CardContent>
                    {/* Perbaiki kondisi empty state */}
                    {(!assessments || assessments.length === 0) ? (
                        <EmptyState
                            icon={FileText}
                            title="Belum ada data penilaian"
                            description={
                                user?.role === 'SUPERVISOR'
                                    ? "Buat penilaian baru untuk memulai"
                                    : "Belum ada penilaian yang tercatat untuk Anda"
                            }
                            action={
                                (user?.role === 'SUPERVISOR' || user?.role === 'ADMIN') && (
                                    <Button onClick={() => router.push('/assessments/create')}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Buat Penilaian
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
                                            <TableHead>Aspek Penilaian</TableHead>
                                            <TableHead>Guru</TableHead>
                                            <TableHead>Supervisor</TableHead>
                                            <TableHead>Tanggal</TableHead>
                                            <TableHead>Skor</TableHead>
                                            <TableHead className="text-right">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {assessments.map((assessment) => (
                                            <TableRow key={assessment.id}>
                                                <TableCell className="font-medium">
                                                    {assessment.aspectName || 'Aspek tidak tersedia'}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <User className="h-4 w-4 text-muted-foreground" />
                                                        <span>{assessment.teacher?.user?.name || 'Guru tidak tersedia'}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <User className="h-4 w-4 text-muted-foreground" />
                                                        <span>{assessment.supervision?.supervisor?.user?.name || 'Supervisor tidak tersedia'}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                                        {assessment.createdAt ?
                                                            format(new Date(assessment.createdAt), 'dd MMM yyyy', { locale: id })
                                                            : '-'
                                                        }
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Badge className={getScoreColor(assessment.score || 0)}>
                                                            <div className="flex items-center gap-1">
                                                                <Star className="h-3 w-3 fill-current" />
                                                                <span>{assessment.score || 0}/5</span>
                                                            </div>
                                                        </Badge>
                                                        <div className="text-yellow-500 text-sm">
                                                            {getScoreStars(assessment.score || 0)}
                                                        </div>
                                                    </div>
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
                                                            <DropdownMenuItem onClick={() => handleView(assessment)}>
                                                                <Eye className="mr-2 h-4 w-4" />
                                                                Lihat Detail
                                                            </DropdownMenuItem>
                                                            {(user?.role === 'SUPERVISOR' || user?.role === 'ADMIN') && (
                                                                <>
                                                                    <DropdownMenuItem onClick={() => handleEdit(assessment)}>
                                                                        <Edit className="mr-2 h-4 w-4" />
                                                                        Edit
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem
                                                                        className="text-red-600"
                                                                        onClick={() => {
                                                                            setSelectedAssessment(assessment);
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
                                        ))}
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

            {/* Edit Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Edit Penilaian</DialogTitle>
                        <DialogDescription>
                            Perbarui skor dan feedback penilaian
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleFormSubmit}>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="aspect">Aspek Penilaian</Label>
                                <Input
                                    id="aspect"
                                    value={selectedAssessment?.aspectName || ''}
                                    disabled
                                    className="bg-muted"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="score">Skor (1-5)</Label>
                                <Select
                                    name="score"
                                    defaultValue={selectedAssessment?.score?.toString() || '3'}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih skor" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1">1 - Sangat Kurang</SelectItem>
                                        <SelectItem value="2">2 - Kurang</SelectItem>
                                        <SelectItem value="3">3 - Cukup</SelectItem>
                                        <SelectItem value="4">4 - Baik</SelectItem>
                                        <SelectItem value="5">5 - Sangat Baik</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="feedback">Feedback</Label>
                                <Textarea
                                    id="feedback"
                                    name="feedback"
                                    defaultValue={selectedAssessment?.feedback || ''}
                                    placeholder="Masukkan feedback untuk guru..."
                                    rows={4}
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDialogOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit">Simpan Perubahan</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle>Hapus Penilaian</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus penilaian ini? Tindakan ini tidak dapat dibatalkan.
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
                            onClick={() => selectedAssessment && handleDelete(selectedAssessment)}
                        >
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}