'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../lib/store/auth-store';
import { supervisionsApi } from '../../lib/api/supervisions-api';
import { Supervision } from '../../lib/types';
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
import { Badge } from '../../components/ui/badge';
import { Pagination } from '../../components/shared/pagination';
import { SearchFilter } from '../../components/shared/search-filter';
import { LoadingSpinner } from '../../components/shared/loading-spinner';
import { EmptyState } from '../../components/shared/empty-state';
import {
    Plus,
    MoreVertical,
    Eye,
    Edit,
    Trash2,
    ClipboardCheck,
    Filter,
    Calendar,
    User,
    Users
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { SupervisionForm } from '../../components/supervisions/supervision-form';

const statusColors: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    COMPLETED: 'bg-green-100 text-green-800',
    RESCHEDULED: 'bg-blue-100 text-blue-800',
    CANCELLED: 'bg-red-100 text-red-800',
};

const typeColors: Record<string, string> = {
    OFFLINE: 'bg-gray-100 text-gray-800',
    ONLINE: 'bg-blue-100 text-blue-800',
    HYBRID: 'bg-purple-100 text-purple-800',
};

export default function SupervisionsPage() {
    const router = useRouter();
    const { user } = useAuthStore();
    const [supervisions, setSupervisions] = useState<Supervision[]>([]);
    const [loading, setLoading] = useState(true);
    const [hasFetched, setHasFetched] = useState(false);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedSupervision, setSelectedSupervision] = useState<Supervision | null>(null);
    const [statusFilter, setStatusFilter] = useState<string>('');

    const itemsPerPage = 10;

    useEffect(() => {
        if (!user) {
            return;
        }
        fetchSupervisions();
    }, [page, search, statusFilter, user]);

    const fetchSupervisions = async () => {
        try {
            setLoading(true);
            const skip = (page - 1) * itemsPerPage;

            const filters: any = {};
            if (statusFilter) filters.status = statusFilter;

            if (user?.role === 'SUPERVISOR') {
                filters.supervisorId = user.id;
            } else if (user?.role === 'TEACHER') {
                filters.teacherId = user.id;
            }

            const response = await supervisionsApi.getAll(skip, itemsPerPage, filters);

            setSupervisions(response?.data || []);
            setTotal(response?.total || 0);
            setHasFetched(true);
        } catch (error) {
            console.error('Error fetching supervisions:', error);
            setSupervisions([]);
            setTotal(0);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    const handleView = (supervision: Supervision) => {
        router.push(`/supervisions/${supervision.id}`);
    };

    const handleEdit = (supervision: Supervision) => {
        setSelectedSupervision(supervision);
        setDialogOpen(true);
    };

    const handleDelete = async (supervision: Supervision) => {
        try {
            await supervisionsApi.delete(supervision.id);
            fetchSupervisions();
            setDeleteDialogOpen(false);
            setSelectedSupervision(null);
        } catch (error) {
            console.error('Error deleting supervision:', error);
        }
    };

    const handleFormSuccess = () => {
        setDialogOpen(false);
        setSelectedSupervision(null);
        fetchSupervisions();
    };

    if (loading && !hasFetched) {
        return <LoadingSpinner message="Memuat data supervisi..." />;
    }

    if (!user) {
        return <LoadingSpinner message="Memuat..." />;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Data Supervisi</h1>
                    <p className="text-muted-foreground">
                        Kelola aktivitas supervisi pengajaran
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <SearchFilter
                        value={search}
                        onChange={handleSearch}
                        placeholder="Cari supervisi..."
                    />
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="icon">
                                <Filter className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuLabel>Filter Status</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => setStatusFilter('')}>
                                Semua
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setStatusFilter('PENDING')}>
                                Pending
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setStatusFilter('COMPLETED')}>
                                Selesai
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setStatusFilter('RESCHEDULED')}>
                                Reschedule
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setStatusFilter('CANCELLED')}>
                                Dibatalkan
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    {(user?.role === 'SUPERVISOR' || user?.role === 'ADMIN') && (
                        <Button onClick={() => setDialogOpen(true)}>
                            <Plus className="mr-2 h-4 w-4" />
                            Buat Supervisi
                        </Button>
                    )}
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Daftar Supervisi</CardTitle>
                </CardHeader>
                <CardContent>
                    {(!supervisions || supervisions.length === 0) ? (
                        <EmptyState
                            icon={ClipboardCheck}
                            title="Belum ada data supervisi"
                            description={
                                user?.role === 'SUPERVISOR'
                                    ? "Buat supervisi baru untuk memulai"
                                    : "Belum ada supervisi yang ditugaskan untuk Anda"
                            }
                            action={
                                (user?.role === 'SUPERVISOR' || user?.role === 'ADMIN') && (
                                    <Button onClick={() => setDialogOpen(true)}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Buat Supervisi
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
                                            <TableHead>Tanggal</TableHead>
                                            <TableHead>Guru</TableHead>
                                            <TableHead>Supervisor</TableHead>
                                            <TableHead>Tipe</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {supervisions.map((supervision) => (
                                            <TableRow key={supervision.id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                                        {supervision.date ?
                                                            format(new Date(supervision.date), 'dd MMM yyyy', { locale: id })
                                                            : '-'
                                                        }
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">
                                                        {supervision.date ?
                                                            format(new Date(supervision.date), 'HH:mm', { locale: id })
                                                            : '-'
                                                        }
                                                    </p>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <User className="h-4 w-4 text-muted-foreground" />
                                                        <span>{supervision.teacher?.user?.name || '-'}</span>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">
                                                        {supervision.teacher?.subject || '-'}
                                                    </p>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Users className="h-4 w-4 text-muted-foreground" />
                                                        <span>{supervision.supervisor?.user?.name || '-'}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge className={typeColors[supervision.type || 'OFFLINE']}>
                                                        {supervision.type || 'OFFLINE'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge className={statusColors[supervision.status || 'PENDING']}>
                                                        {supervision.status || 'PENDING'}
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
                                                            <DropdownMenuItem onClick={() => handleView(supervision)}>
                                                                <Eye className="mr-2 h-4 w-4" />
                                                                Lihat Detail
                                                            </DropdownMenuItem>
                                                            {(user?.role === 'SUPERVISOR' || user?.role === 'ADMIN') && (
                                                                <>
                                                                    <DropdownMenuItem onClick={() => handleEdit(supervision)}>
                                                                        <Edit className="mr-2 h-4 w-4" />
                                                                        Edit
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem
                                                                        className="text-red-600"
                                                                        onClick={() => {
                                                                            setSelectedSupervision(supervision);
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

            <SupervisionForm
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                supervision={selectedSupervision}
                onSuccess={handleFormSuccess}
            />

            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle>Hapus Supervisi</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus data supervisi ini? Tindakan ini tidak dapat dibatalkan.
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
                            onClick={() => selectedSupervision && handleDelete(selectedSupervision)}
                        >
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}