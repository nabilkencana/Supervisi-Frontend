'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../lib/store/auth-store';
import { supervisorsApi } from '../../lib/api/supervisors-api';
import { Supervisor } from '../../lib/types';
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
import { SupervisorFormDialog } from '../../components/supervisors/supervisor-form-dialog';
import { AssignTeachersDialog } from '../../components/supervisors/assign-teachers-dialog';
import {
    Plus,
    MoreVertical,
    Eye,
    Edit,
    Trash2,
    UserCog,
    Filter,
    Users,
    Mail,
    Phone,
    Award,
    Download,
    UserPlus
} from 'lucide-react';

export default function SupervisorsPage() {
    const router = useRouter();
    const { user } = useAuthStore();
    const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [formDialogOpen, setFormDialogOpen] = useState(false);
    const [assignDialogOpen, setAssignDialogOpen] = useState(false);
    const [selectedSupervisor, setSelectedSupervisor] = useState<Supervisor | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

    const itemsPerPage = 10;

    useEffect(() => {
        if (user?.role !== 'ADMIN') {
            router.push('/dashboard');
            return;
        }
        fetchSupervisors();
    }, [page, search]);

    const fetchSupervisors = async () => {
        try {
            setLoading(true);
            const skip = (page - 1) * itemsPerPage;
            const response = await supervisorsApi.getAll(skip, itemsPerPage);
            setSupervisors(response.data);
            setTotal(response.total);
        } catch (error) {
            console.error('Error fetching supervisors:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    const handleDelete = async (supervisor: Supervisor) => {
        try {
            await supervisorsApi.delete(supervisor.id);
            fetchSupervisors();
            setDeleteDialogOpen(false);
        } catch (error) {
            console.error('Error deleting supervisor:', error);
        }
    };

    const handleEdit = (supervisor: Supervisor) => {
        setSelectedSupervisor(supervisor);
        setFormDialogOpen(true);
    };

    const handleView = (supervisor: Supervisor) => {
        router.push(`/supervisors/${supervisor.id}`);
    };

    const handleAssignTeachers = (supervisor: Supervisor) => {
        setSelectedSupervisor(supervisor);
        setAssignDialogOpen(true);
    };

    const handleFormSuccess = () => {
        setFormDialogOpen(false);
        setSelectedSupervisor(null);
        fetchSupervisors();
    };

    if (loading && supervisors.length === 0) {
        return <LoadingSpinner message="Memuat data supervisor..." />;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Data Supervisor</h1>
                    <p className="text-muted-foreground">
                        Kelola data supervisor dan penugasan guru
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <SearchFilter
                        value={search}
                        onChange={handleSearch}
                        placeholder="Cari supervisor..."
                    />
                    <Button variant="outline" size="icon">
                        <Filter className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon">
                        <Download className="h-4 w-4" />
                    </Button>

                    {/* Gunakan SupervisorFormDialog */}
                    <SupervisorFormDialog
                        onSuccess={handleFormSuccess}
                        open={formDialogOpen}
                        onOpenChange={setFormDialogOpen}
                    />
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Daftar Supervisor</CardTitle>
                </CardHeader>
                <CardContent>
                    {supervisors.length === 0 ? (
                        <EmptyState
                            icon={UserCog}
                            title="Belum ada data supervisor"
                            description="Tambahkan supervisor baru untuk memulai"
                            action={
                                <Button onClick={() => setFormDialogOpen(true)}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Tambah Supervisor
                                </Button>
                            }
                        />
                    ) : (
                        <>
                            <div className="rounded-md border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>NIP</TableHead>
                                            <TableHead>Supervisor</TableHead>
                                            <TableHead>Spesialisasi</TableHead>
                                            <TableHead>Kontak</TableHead>
                                            <TableHead>Guru yang Diawasi</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {supervisors.map((supervisor) => (
                                            <TableRow key={supervisor.id}>
                                                <TableCell className="font-medium">
                                                    {supervisor.nip}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                                            <span className="text-sm font-medium">
                                                                {supervisor.user?.name?.charAt(0)}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <p className="font-medium">{supervisor.user?.name}</p>
                                                            <p className="text-sm text-muted-foreground">
                                                                {supervisor.user?.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {supervisor.specialization || '-'}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="space-y-1">
                                                        <div className="flex items-center gap-1">
                                                            <Mail className="h-3 w-3 text-muted-foreground" />
                                                            <span className="text-xs">{supervisor.user?.email}</span>
                                                        </div>
                                                        {supervisor.user?.phone && (
                                                            <div className="flex items-center gap-1">
                                                                <Phone className="h-3 w-3 text-muted-foreground" />
                                                                <span className="text-xs">{supervisor.user.phone}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Users className="h-4 w-4 text-muted-foreground" />
                                                        <span className="font-medium">
                                                            {supervisor.assignedTeachers?.length || 0} guru
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={
                                                            supervisor.user?.isActive ? "default" : "secondary"
                                                        }
                                                    >
                                                        {supervisor.user?.isActive ? 'Aktif' : 'Nonaktif'}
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
                                                            <DropdownMenuItem
                                                                onClick={() => handleView(supervisor)}
                                                            >
                                                                <Eye className="mr-2 h-4 w-4" />
                                                                Lihat Detail
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() => handleEdit(supervisor)}
                                                            >
                                                                <Edit className="mr-2 h-4 w-4" />
                                                                Edit
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() => handleAssignTeachers(supervisor)}
                                                            >
                                                                <UserPlus className="mr-2 h-4 w-4" />
                                                                Atur Guru
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem
                                                                className="text-red-600"
                                                                onClick={() => {
                                                                    setSelectedSupervisor(supervisor);
                                                                    setDeleteDialogOpen(true);
                                                                }}
                                                            >
                                                                <Trash2 className="mr-2 h-4 w-4" />
                                                                Hapus
                                                            </DropdownMenuItem>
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

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle>Hapus Supervisor</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus supervisor{' '}
                            <span className="font-semibold">{selectedSupervisor?.user?.name}</span>
                            ? Tindakan ini tidak dapat dibatalkan.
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
                            onClick={() => selectedSupervisor && handleDelete(selectedSupervisor)}
                        >
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Assign Teachers Dialog */}
            <AssignTeachersDialog
                open={assignDialogOpen}
                onOpenChange={setAssignDialogOpen}
                supervisor={selectedSupervisor}
                onSuccess={() => {
                    setAssignDialogOpen(false);
                    fetchSupervisors();
                }}
            />
        </div>
    );
}