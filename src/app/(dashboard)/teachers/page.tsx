'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../lib/store/auth-store';
import { teachersApi } from '../../lib/api/teachers-api';
import { Teacher } from '../../lib/types';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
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
    DialogTrigger,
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
    Search,
    MoreVertical,
    Eye,
    Edit,
    Trash2,
    Users,
    Filter,
    Download
} from 'lucide-react';
import { TeacherForm } from '../../components/teachers/teacher-form';

export default function TeachersPage() {
    const router = useRouter();
    const { user } = useAuthStore();
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [hasFetched, setHasFetched] = useState(false); // Tambah state ini
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

    const itemsPerPage = 10;

    useEffect(() => {
        if (user?.role !== 'ADMIN') {
            router.push('/dashboard');
            return;
        }
        fetchTeachers();
    }, [page, search]);

    const fetchTeachers = async () => {
        try {
            setLoading(true);

            const skip = (page - 1) * itemsPerPage;

            const result = await teachersApi.getAll(
                skip,
                itemsPerPage,
                search
            );

            setTeachers(result?.data ?? []);
            setTotal(result?.total ?? 0);

            setHasFetched(true);

        } catch (error) {
            console.error('Error fetching teachers:', error);
            setTeachers([]);
            setTotal(0);
        } finally {
            setLoading(false);
        }
    };


    const handleSearch = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    const handleDelete = async (teacher: Teacher) => {
        try {
            await teachersApi.delete(teacher.id);
            fetchTeachers();
            setDeleteDialogOpen(false);
        } catch (error) {
            console.error('Error deleting teacher:', error);
        }
    };

    const handleEdit = (teacher: Teacher) => {
        setSelectedTeacher(teacher);
        setDialogOpen(true);
    };

    const handleView = (teacher: Teacher) => {
        router.push(`/teachers/${teacher.id}`);
    };

    const handleFormSuccess = () => {
        setDialogOpen(false);
        setSelectedTeacher(null);
        fetchTeachers();
    };

    if (loading && !hasFetched) {
        return <LoadingSpinner message="Memuat data guru..." />;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Data Guru</h1>
                    <p className="text-muted-foreground">
                        Kelola data guru dan informasi pengajaran
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <SearchFilter
                        value={search}
                        onChange={handleSearch}
                        placeholder="Cari guru..."
                    />
                    <Button variant="outline" size="icon">
                        <Filter className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon">
                        <Download className="h-4 w-4" />
                    </Button>
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                Tambah Guru
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px]">
                            <DialogHeader>
                                <DialogTitle>
                                    {selectedTeacher ? 'Edit Guru' : 'Tambah Guru Baru'}
                                </DialogTitle>
                                <DialogDescription>
                                    Isi data guru dengan lengkap dan benar.
                                </DialogDescription>
                            </DialogHeader>
                            <TeacherForm
                                teacher={selectedTeacher}
                                onSuccess={handleFormSuccess}
                                onCancel={() => {
                                    setDialogOpen(false);
                                    setSelectedTeacher(null);
                                }}
                            />
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Daftar Guru</CardTitle>
                </CardHeader>
                <CardContent>
                    {(!teachers || teachers.length === 0) ? (
                        <EmptyState
                            icon={Users}
                            title="Belum ada data guru"
                            description="Tambahkan guru baru untuk memulai"
                            action={
                                <Button onClick={() => setDialogOpen(true)}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Tambah Guru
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
                                            <TableHead>Nama</TableHead>
                                            <TableHead>Mata Pelajaran</TableHead>
                                            <TableHead>Kelas</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {teachers.map((teacher) => (
                                            <TableRow key={teacher.id}>
                                                <TableCell className="font-medium">
                                                    {teacher.nip}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                                            <span className="text-sm font-medium">
                                                                {teacher.user?.name?.charAt(0)}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <p className="font-medium">{teacher.user?.name}</p>
                                                            <p className="text-sm text-muted-foreground">
                                                                {teacher.user?.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>{teacher.subject}</TableCell>
                                                <TableCell>{teacher.classroom || '-'}</TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={
                                                            teacher.user?.isActive ? 'default' : 'secondary'
                                                        }
                                                    >
                                                        {teacher.user?.isActive ? 'Aktif' : 'Nonaktif'}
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
                                                                onClick={() => handleView(teacher)}
                                                            >
                                                                <Eye className="mr-2 h-4 w-4" />
                                                                Lihat Detail
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() => handleEdit(teacher)}
                                                            >
                                                                <Edit className="mr-2 h-4 w-4" />
                                                                Edit
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem
                                                                className="text-red-600"
                                                                onClick={() => {
                                                                    setSelectedTeacher(teacher);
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
                        <DialogTitle>Hapus Guru</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus guru{' '}
                            <span className="font-semibold">{selectedTeacher?.user?.name}</span>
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
                            onClick={() => selectedTeacher && handleDelete(selectedTeacher)}
                        >
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}