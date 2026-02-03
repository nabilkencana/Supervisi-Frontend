'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../lib/store/auth-store';
import { schedulesApi } from '../../lib/api/schedules-api';
import { teachersApi } from '../../lib/api/teachers-api';
import { Schedule } from '../../lib/types';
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
import { Calendar } from '../../components/ui/calendar';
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
    Calendar as CalendarIcon,
    Filter,
    Clock,
    MapPin,
    Users,
    Download,
    CheckCircle,
    XCircle,
    RefreshCw
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { ScheduleForm } from '../../components/schedules/schedule-form';

const statusColors: Record<string, string> = {
    SCHEDULED: 'bg-blue-100 text-blue-800',
    IN_PROGRESS: 'bg-yellow-100 text-yellow-800',
    COMPLETED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-red-100 text-red-800',
    RESCHEDULED: 'bg-purple-100 text-purple-800',
};

const typeColors: Record<string, string> = {
    CLASS_OBSERVATION: 'bg-indigo-100 text-indigo-800',
    MEETING: 'bg-pink-100 text-pink-800',
    WORKSHOP: 'bg-orange-100 text-orange-800',
    EVALUATION: 'bg-teal-100 text-teal-800',
};

export default function SchedulesPage() {
    const router = useRouter();
    const { user } = useAuthStore();
    const { toast } = useToast();
    const [schedules, setSchedules] = useState<Schedule[]>([]);
    const [loading, setLoading] = useState(true);
    const [hasFetched, setHasFetched] = useState(false); // Tambah state ini
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [statusDialogOpen, setStatusDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
    const [statusFilter, setStatusFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [dateFilter, setDateFilter] = useState<Date | undefined>();
    const [upcomingOnly, setUpcomingOnly] = useState(true);
    const [calendarView, setCalendarView] = useState(false);

    const itemsPerPage = 10;

    useEffect(() => {
        // Cek apakah user sudah terautentikasi
        if (!user) {
            return; // Tunggu sampai user tersedia
        }

        fetchSchedules();
    }, [page, search, statusFilter, typeFilter, dateFilter, upcomingOnly, user]);

    const fetchSchedules = async () => {
        try {
            setLoading(true);
            const skip = (page - 1) * itemsPerPage;

            const filters: any = {};
            if (statusFilter) filters.status = statusFilter;
            if (typeFilter) filters.type = typeFilter;
            if (dateFilter) {
                filters.startDate = format(dateFilter, 'yyyy-MM-dd');
                filters.endDate = format(dateFilter, 'yyyy-MM-dd');
            }

            if (upcomingOnly) {
                filters.startDate = format(new Date(), 'yyyy-MM-dd');
            }

            if (user?.role === 'SUPERVISOR') {
                filters.supervisorId = user.id;
            } else if (user?.role === 'TEACHER') {
                filters.teacherId = user.id;
            }

            const response = await schedulesApi.getAll(skip, itemsPerPage, filters);

            // Pastikan response.data selalu array
            setSchedules(response?.data || []);
            setTotal(response?.total || 0);
            setHasFetched(true); // Setelah berhasil fetch
        } catch (error) {
            console.error('Error fetching schedules:', error);
            toast({
                title: 'Error',
                description: 'Gagal memuat data jadwal',
                variant: 'destructive',
            });
            setSchedules([]); // Set array kosong jika error
            setTotal(0);
        } finally {
            setLoading(false);
        }
    };

    const fetchUpcomingSchedules = async () => {
        try {
            const response = await schedulesApi.getUpcomingSchedules(
                user?.id || '',
                user?.role || '',
                7
            );
            setSchedules(response || []); // Pastikan selalu array
        } catch (error) {
            console.error('Error fetching upcoming schedules:', error);
            toast({
                title: 'Error',
                description: 'Gagal memuat jadwal mendatang',
                variant: 'destructive',
            });
        }
    };

    const handleSearch = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    const handleView = (schedule: Schedule) => {
        router.push(`/schedules/${schedule.id}`);
    };

    const handleEdit = (schedule: Schedule) => {
        setSelectedSchedule(schedule);
        setDialogOpen(true);
    };

    const handleStatusUpdate = (schedule: Schedule) => {
        setSelectedSchedule(schedule);
        setStatusDialogOpen(true);
    };

    const handleDelete = async (schedule: Schedule) => {
        try {
            await schedulesApi.delete(schedule.id);
            toast({
                title: 'Berhasil',
                description: 'Jadwal berhasil dihapus',
            });
            fetchSchedules();
            setDeleteDialogOpen(false);
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Gagal menghapus jadwal',
                variant: 'destructive',
            });
        }
    };

    const handleStatusSubmit = async (status: string, notes?: string) => {
        if (!selectedSchedule) return;

        try {
            await schedulesApi.updateStatus(selectedSchedule.id, { status, notes });
            toast({
                title: 'Berhasil',
                description: 'Status jadwal berhasil diperbarui',
            });
            setStatusDialogOpen(false);
            fetchSchedules();
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Gagal memperbarui status jadwal',
                variant: 'destructive',
            });
        }
    };

    const handleFormSuccess = () => {
        setDialogOpen(false);
        setSelectedSchedule(null);
        fetchSchedules();
    };

    // Perbaiki kondisi loading
    if (loading && !hasFetched) {
        return <LoadingSpinner message="Memuat data jadwal..." />;
    }

    // Tambahkan pengecekan jika user belum terautentikasi
    if (!user) {
        return <LoadingSpinner message="Memuat..." />;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Jadwal Supervisi</h1>
                    <p className="text-muted-foreground">
                        Kelola jadwal kegiatan supervisi dan pengajaran
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <SearchFilter
                        value={search}
                        onChange={handleSearch}
                        placeholder="Cari jadwal..."
                    />
                    <Button
                        variant={upcomingOnly ? "default" : "outline"}
                        size="sm"
                        onClick={() => setUpcomingOnly(!upcomingOnly)}
                    >
                        <Clock className="mr-2 h-4 w-4" />
                        {upcomingOnly ? 'Mendatang' : 'Semua'}
                    </Button>
                    <Button
                        variant={calendarView ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCalendarView(!calendarView)}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        Kalender
                    </Button>
                    {(user?.role === 'SUPERVISOR' || user?.role === 'ADMIN') && (
                        <Button onClick={() => setDialogOpen(true)}>
                            <Plus className="mr-2 h-4 w-4" />
                            Buat Jadwal
                        </Button>
                    )}
                </div>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Filter Status</label>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Semua Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Status</SelectItem>
                                    <SelectItem value="SCHEDULED">Terjadwal</SelectItem>
                                    <SelectItem value="IN_PROGRESS">Dalam Proses</SelectItem>
                                    <SelectItem value="COMPLETED">Selesai</SelectItem>
                                    <SelectItem value="CANCELLED">Dibatalkan</SelectItem>
                                    <SelectItem value="RESCHEDULED">Reschedule</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Filter Tipe</label>
                            <Select value={typeFilter} onValueChange={setTypeFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Semua Tipe" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Tipe</SelectItem>
                                    <SelectItem value="CLASS_OBSERVATION">Observasi Kelas</SelectItem>
                                    <SelectItem value="MEETING">Pertemuan</SelectItem>
                                    <SelectItem value="WORKSHOP">Workshop</SelectItem>
                                    <SelectItem value="EVALUATION">Evaluasi</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Filter Tanggal</label>
                            <Calendar
                                mode="single"
                                selected={dateFilter}
                                onSelect={setDateFilter}
                                className="rounded-md border"
                            />
                            {dateFilter && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setDateFilter(undefined)}
                                    className="text-xs"
                                >
                                    Hapus filter
                                </Button>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Aksi Cepat</label>
                            <div className="flex flex-col gap-2">
                                <Button
                                    variant="outline"
                                    onClick={fetchUpcomingSchedules}
                                    className="justify-start"
                                >
                                    <Clock className="mr-2 h-4 w-4" />
                                    7 Hari Mendatang
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setStatusFilter('all');
                                        setTypeFilter('all');
                                        setDateFilter(undefined);
                                        setUpcomingOnly(false);
                                    }}
                                    className="justify-start"
                                >
                                    <RefreshCw className="mr-2 h-4 w-4" />
                                    Reset Filter
                                </Button>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {calendarView ? (
                <Card>
                    <CardHeader>
                        <CardTitle>Kalender Jadwal</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[600px] rounded-lg border">
                            {/* Calendar component would go here */}
                            <div className="flex items-center justify-center h-full">
                                <p className="text-muted-foreground">Kalender view coming soon...</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <Card>
                    <CardHeader>
                        <CardTitle>Daftar Jadwal</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {/* Perbaiki kondisi empty state */}
                        {(!schedules || schedules.length === 0) ? (
                            <EmptyState
                                icon={CalendarIcon}
                                title="Belum ada jadwal"
                                description={
                                    user?.role === 'SUPERVISOR'
                                        ? "Buat jadwal baru untuk memulai"
                                        : "Belum ada jadwal yang ditugaskan untuk Anda"
                                }
                                action={
                                    (user?.role === 'SUPERVISOR' || user?.role === 'ADMIN') && (
                                        <Button onClick={() => setDialogOpen(true)}>
                                            <Plus className="mr-2 h-4 w-4" />
                                            Buat Jadwal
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
                                                <TableHead>Tanggal & Waktu</TableHead>
                                                <TableHead>Kegiatan</TableHead>
                                                <TableHead>Guru</TableHead>
                                                <TableHead>Supervisor</TableHead>
                                                <TableHead>Lokasi</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead className="text-right">Aksi</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {schedules.map((schedule) => (
                                                <TableRow key={schedule.id}>
                                                    <TableCell>
                                                        <div className="space-y-1">
                                                            <div className="flex items-center gap-2">
                                                                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                                                                <span className="font-medium">
                                                                    {schedule.scheduledDate ?
                                                                        format(new Date(schedule.scheduledDate), 'dd MMM yyyy', { locale: id })
                                                                        : '-'
                                                                    }
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                                <Clock className="h-3 w-3" />
                                                                {schedule.scheduledDate ?
                                                                    format(new Date(schedule.scheduledDate), 'HH:mm', { locale: id })
                                                                    : '-'
                                                                }
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="space-y-1">
                                                            <Badge className={typeColors[schedule.type || 'MEETING']}>
                                                                {schedule.type ? schedule.type.replace('_', ' ') : 'Meeting'}
                                                            </Badge>
                                                            <p className="text-sm">{schedule.description || 'Tidak ada deskripsi'}</p>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <Users className="h-4 w-4 text-muted-foreground" />
                                                            <span>{schedule.teacher?.user?.name || 'Guru tidak tersedia'}</span>
                                                        </div>
                                                        <p className="text-sm text-muted-foreground">
                                                            {schedule.teacher?.subject || '-'}
                                                        </p>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <Users className="h-4 w-4 text-muted-foreground" />
                                                            <span>{schedule.supervisor?.user?.name || 'Supervisor tidak tersedia'}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {schedule.location ? (
                                                            <div className="flex items-center gap-2">
                                                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                                                <span className="text-sm">{schedule.location}</span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-sm text-muted-foreground">-</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge className={statusColors[schedule.status || 'SCHEDULED']}>
                                                            {schedule.status ? schedule.status.replace('_', ' ') : 'Terjadwal'}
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
                                                                <DropdownMenuItem onClick={() => handleView(schedule)}>
                                                                    <Eye className="mr-2 h-4 w-4" />
                                                                    Lihat Detail
                                                                </DropdownMenuItem>
                                                                {(user?.role === 'SUPERVISOR' || user?.role === 'ADMIN') && (
                                                                    <>
                                                                        <DropdownMenuItem onClick={() => handleEdit(schedule)}>
                                                                            <Edit className="mr-2 h-4 w-4" />
                                                                            Edit
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuItem onClick={() => handleStatusUpdate(schedule)}>
                                                                            <CheckCircle className="mr-2 h-4 w-4" />
                                                                            Update Status
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuSeparator />
                                                                        <DropdownMenuItem
                                                                            className="text-red-600"
                                                                            onClick={() => {
                                                                                setSelectedSchedule(schedule);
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
            )}

            {/* Create/Edit Schedule Dialog */}
            <ScheduleForm
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                schedule={selectedSchedule}
                onSuccess={handleFormSuccess}
            />

            {/* Status Update Dialog */}
            <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle>Update Status Jadwal</DialogTitle>
                        <DialogDescription>
                            Ubah status jadwal dan tambahkan catatan jika diperlukan
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Status Baru</label>
                            <Select onValueChange={(value) => {
                                if (selectedSchedule) {
                                    handleStatusSubmit(value);
                                }
                            }}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="SCHEDULED">Terjadwal</SelectItem>
                                    <SelectItem value="IN_PROGRESS">Dalam Proses</SelectItem>
                                    <SelectItem value="COMPLETED">Selesai</SelectItem>
                                    <SelectItem value="CANCELLED">Dibatalkan</SelectItem>
                                    <SelectItem value="RESCHEDULED">Reschedule</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setStatusDialogOpen(false)}
                        >
                            Batal
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle>Hapus Jadwal</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus jadwal ini? Tindakan ini tidak dapat dibatalkan.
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
                            onClick={() => selectedSchedule && handleDelete(selectedSchedule)}
                        >
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}