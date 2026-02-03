'use client';

import React, { useState, useEffect } from 'react';
import { Supervisor, Teacher } from '../../lib/types';
import { supervisorsApi } from '../../lib/api/supervisors-api';
import { teachersApi } from '../../lib/api/teachers-api';
import { Button } from '../ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '../ui/dialog';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../../components/ui/scroll-area';
import { Separator } from '../ui/separator';
import { useToast } from '../../lib/hooks/use-toast';
import { Search, User, X, Check, BookOpen, Users } from 'lucide-react';
import { cn } from '../../lib/utils/helpers';

interface AssignTeachersDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    supervisor: Supervisor | null;
    onSuccess: () => void;
}

export function AssignTeachersDialog({
    open,
    onOpenChange,
    supervisor,
    onSuccess,
}: AssignTeachersDialogProps) {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [search, setSearch] = useState('');
    const [selectedTeacherIds, setSelectedTeacherIds] = useState<string[]>([]);
    const [assignedTeachers, setAssignedTeachers] = useState<Teacher[]>([]);

    useEffect(() => {
        if (supervisor && open) {
            fetchTeachers();
            fetchAssignedTeachers();
        }
    }, [supervisor, open]);

    useEffect(() => {
        if (search) {
            searchTeachers();
        } else {
            fetchTeachers();
        }
    }, [search]);

    const fetchTeachers = async () => {
        try {
            const response = await teachersApi.getAll(0, 50);
            setTeachers(response.data);
        } catch (error) {
            console.error('Error fetching teachers:', error);
        }
    };

    const searchTeachers = async () => {
        try {
            const response = await teachersApi.getAll(0, 50, search);
            setTeachers(response.data);
        } catch (error) {
            console.error('Error searching teachers:', error);
        }
    };

    const fetchAssignedTeachers = async () => {
        if (!supervisor) return;

        try {
            const response = await supervisorsApi.getAssignedTeachers(supervisor.id);
            setAssignedTeachers(response);
            setSelectedTeacherIds(response.map(teacher => teacher.id));
        } catch (error) {
            console.error('Error fetching assigned teachers:', error);
        }
    };

    const toggleTeacherSelection = (teacherId: string) => {
        setSelectedTeacherIds(prev => {
            if (prev.includes(teacherId)) {
                return prev.filter(id => id !== teacherId);
            } else {
                return [...prev, teacherId];
            }
        });
    };

    const handleSubmit = async () => {
        if (!supervisor) return;

        try {
            setLoading(true);
            await supervisorsApi.assignTeachers(supervisor.id, {
                teacherIds: selectedTeacherIds,
            });

            toast({
                title: 'Berhasil',
                description: 'Guru berhasil ditugaskan ke supervisor',
            });

            onSuccess();
            onOpenChange(false);
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Terjadi kesalahan',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    if (!supervisor) return null;

    const availableTeachers = teachers.filter(
        teacher => !selectedTeacherIds.includes(teacher.id)
    );

    const selectedTeachers = teachers.filter(
        teacher => selectedTeacherIds.includes(teacher.id)
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[800px] max-h-[90vh]">
                <DialogHeader>
                    <DialogTitle>Atur Penugasan Guru</DialogTitle>
                    <DialogDescription>
                        Pilih guru yang akan diawasi oleh {supervisor.user?.name}
                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-2 gap-6">
                    {/* Available Teachers */}
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="search-teachers">Cari Guru</Label>
                            <div className="relative mt-1">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="search-teachers"
                                    placeholder="Cari berdasarkan nama, NIP, atau mata pelajaran..."
                                    className="pl-9"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        <ScrollArea className="h-[400px] rounded-md border">
                            <div className="p-4 space-y-2">
                                <h4 className="font-medium text-sm text-muted-foreground">
                                    Guru Tersedia ({availableTeachers.length})
                                </h4>
                                {availableTeachers.map((teacher) => (
                                    <div
                                        key={teacher.id}
                                        className={cn(
                                            "flex items-center justify-between p-3 rounded-lg border cursor-pointer hover:bg-accent transition-colors",
                                            selectedTeacherIds.includes(teacher.id) && "bg-primary/10 border-primary"
                                        )}
                                        onClick={() => toggleTeacherSelection(teacher.id)}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                                <User className="h-4 w-4 text-primary" />
                                            </div>
                                            <div>
                                                <p className="font-medium">{teacher.user?.name}</p>
                                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                    <span>{teacher.nip}</span>
                                                    <Separator orientation="vertical" className="h-3" />
                                                    <span className="flex items-center gap-1">
                                                        <BookOpen className="h-3 w-3" />
                                                        {teacher.subject}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        {selectedTeacherIds.includes(teacher.id) ? (
                                            <Check className="h-4 w-4 text-primary" />
                                        ) : (
                                            <div className="h-4 w-4 rounded-full border" />
                                        )}
                                    </div>
                                ))}
                                {availableTeachers.length === 0 && (
                                    <div className="text-center py-8 text-muted-foreground">
                                        <Users className="h-8 w-8 mx-auto mb-2" />
                                        <p>Tidak ada guru tersedia</p>
                                    </div>
                                )}
                            </div>
                        </ScrollArea>
                    </div>

                    {/* Selected Teachers */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <Label>Guru yang Dipilih</Label>
                            <Badge variant="outline">
                                {selectedTeacherIds.length} guru terpilih
                            </Badge>
                        </div>

                        <ScrollArea className="h-[400px] rounded-md border">
                            <div className="p-4 space-y-2">
                                {selectedTeachers.length > 0 ? (
                                    selectedTeachers.map((teacher) => (
                                        <div
                                            key={teacher.id}
                                            className="flex items-center justify-between p-3 rounded-lg border bg-primary/5"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                                                    <User className="h-4 w-4 text-primary" />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-medium">{teacher.user?.name}</p>
                                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                        <span>{teacher.nip}</span>
                                                        <Separator orientation="vertical" className="h-3" />
                                                        <span>{teacher.subject}</span>
                                                        {teacher.classroom && (
                                                            <>
                                                                <Separator orientation="vertical" className="h-3" />
                                                                <span>Kelas {teacher.classroom}</span>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6"
                                                onClick={() => toggleTeacherSelection(teacher.id)}
                                            >
                                                <X className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-8 text-muted-foreground">
                                        <Users className="h-8 w-8 mx-auto mb-2" />
                                        <p>Belum ada guru yang dipilih</p>
                                        <p className="text-sm">Pilih guru dari kolom sebelah kiri</p>
                                    </div>
                                )}
                            </div>
                        </ScrollArea>

                        {/* Previously Assigned Teachers */}
                        {assignedTeachers.length > 0 && (
                            <div className="mt-4">
                                <Label className="text-sm text-muted-foreground">
                                    Sebelumnya Ditugaskan ({assignedTeachers.length} guru)
                                </Label>
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {assignedTeachers.map((teacher) => (
                                        <Badge
                                            key={teacher.id}
                                            variant="outline"
                                            className={cn(
                                                "gap-1",
                                                !selectedTeacherIds.includes(teacher.id) && "opacity-50"
                                            )}
                                        >
                                            <User className="h-3 w-3" />
                                            {teacher.user?.name}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={loading}
                    >
                        Batal
                    </Button>
                    <Button onClick={handleSubmit} loading={loading}>
                        Simpan Penugasan
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}