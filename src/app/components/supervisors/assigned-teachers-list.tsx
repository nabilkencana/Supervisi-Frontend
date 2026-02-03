'use client';

import React, { useState, useEffect } from 'react';
import { Teacher } from '../../lib/types';
import { supervisorsApi } from '../../lib/api/supervisors-api';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../../components/ui/table';
import { Badge } from '../../components/ui/badge';
import { LoadingSpinner } from '../../components/shared/loading-spinner';
import { EmptyState } from '../../components/shared/empty-state';
import { User, Mail, Phone, BookOpen, School, Eye, Users } from 'lucide-react';

interface AssignedTeachersListProps {
    supervisorId: string;
}

export function AssignedTeachersList({ supervisorId }: AssignedTeachersListProps) {
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAssignedTeachers();
    }, [supervisorId]);

    const fetchAssignedTeachers = async () => {
        try {
            setLoading(true);
            const data = await supervisorsApi.getAssignedTeachers(supervisorId);
            setTeachers(data);
        } catch (error) {
            console.error('Error fetching assigned teachers:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <LoadingSpinner message="Memuat data guru..." />;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Guru yang Diawasi</CardTitle>
                <CardDescription>
                    Daftar guru yang ditugaskan kepada supervisor ini
                </CardDescription>
            </CardHeader>
            <CardContent>
                {teachers.length === 0 ? (
                    <EmptyState
                        icon={Users}
                        title="Belum ada guru yang ditugaskan"
                        description="Tambahkan guru untuk diawasi oleh supervisor ini"
                    />
                ) : (
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Guru</TableHead>
                                    <TableHead>Informasi</TableHead>
                                    <TableHead>Mata Pelajaran</TableHead>
                                    <TableHead>Kelas</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {teachers.map((teacher) => (
                                    <TableRow key={teacher.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                                    <User className="h-5 w-5 text-primary" />
                                                </div>
                                                <div>
                                                    <p className="font-medium">{teacher.user?.name}</p>
                                                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                                        <Mail className="h-3 w-3" />
                                                        <span>{teacher.user?.email}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-1">
                                                    <Badge variant="outline" className="text-xs">
                                                        NIP: {teacher.nip}
                                                    </Badge>
                                                </div>
                                                {teacher.user?.phone && (
                                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                        <Phone className="h-3 w-3" />
                                                        <span>{teacher.user.phone}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <BookOpen className="h-4 w-4 text-muted-foreground" />
                                                <span>{teacher.subject}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {teacher.classroom ? (
                                                <Badge variant="outline">
                                                    <School className="mr-1 h-3 w-3" />
                                                    {teacher.classroom}
                                                </Badge>
                                            ) : (
                                                <span className="text-muted-foreground">-</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={teacher.user?.isActive ? "default" : "secondary"}>
                                                {teacher.user?.isActive ? 'Aktif' : 'Nonaktif'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm">
                                                <Eye className="mr-2 h-4 w-4" />
                                                Lihat
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}