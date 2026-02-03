'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Report } from '../../lib/types';
import { reportsApi } from '../../lib/api/reports-api';
import { teachersApi } from '../../lib/api/teachers-api';
import { supervisorsApi } from '../../lib/api/supervisors-api';
import { Button } from '../../components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '../../components/ui/dialog';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../../components/ui/select';
import { useToast } from '../../lib/hooks/use-toast';
import { useAuthStore } from '../../lib/store/auth-store';

const reportSchema = z.object({
    supervisorId: z.string().min(1, 'Supervisor harus dipilih'),
    teacherId: z.string().min(1, 'Guru harus dipilih'),
    title: z.string().min(1, 'Judul harus diisi'),
    content: z.string().min(1, 'Konten harus diisi'),
    period: z.string().min(1, 'Periode harus diisi'),
    averageScore: z.number().min(0).max(100).optional(),
    recommendations: z.string().optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
});

type ReportFormData = z.infer<typeof reportSchema>;

interface ReportFormProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    report?: Report | null;
    onSuccess: () => void;
}

export function ReportForm({
    open,
    onOpenChange,
    report,
    onSuccess,
}: ReportFormProps) {
    const { toast } = useToast();
    const { user } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [teachers, setTeachers] = useState<any[]>([]);
    const [supervisors, setSupervisors] = useState<any[]>([]);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
        reset,
    } = useForm({
        resolver: zodResolver(reportSchema),
        defaultValues: report || {
            supervisorId: user?.id || '',
            teacherId: '',
            title: '',
            content: '',
            period: new Date().toISOString().slice(0, 7), // YYYY-MM
            averageScore: undefined,
            recommendations: '',
            status: 'DRAFT',
        },
    });

    useEffect(() => {
        if (open) {
            fetchData();
            if (report) {
                reset(report);
            } else {
                reset({
                    supervisorId: user?.id || '',
                    teacherId: '',
                    title: '',
                    content: '',
                    period: new Date().toISOString().slice(0, 7),
                    averageScore: undefined,
                    recommendations: '',
                    status: 'DRAFT',
                });
            }
        }
    }, [open, report, reset, user]);

    const fetchData = async () => {
        try {
            const [teachersRes, supervisorsRes] = await Promise.all([
                teachersApi.getAll(0, 100),      // returns PaginatedResponse<Teacher>
                supervisorsApi.getAll(0, 100),   // returns PaginatedResponse<Supervisor>
            ]);
            
            console.log('TEACHERS RAW:', teachersRes);
            console.log('SUPERVISORS RAW:', supervisorsRes);
            setTeachers(teachersRes?.data ?? []);       // <-- pakai data dari PaginatedResponse
            setSupervisors(supervisorsRes?.data ?? []); // <-- pakai data dari PaginatedResponse
        } catch (error) {
            console.error('Error fetching data:', error);
            setTeachers([]);
            setSupervisors([]);
        }
    };


    const onSubmit = async (data: ReportFormData) => {
        try {
            setLoading(true);

            if (report) {
                await reportsApi.update(report.id, data);
                toast({
                    title: 'Berhasil',
                    description: 'Laporan berhasil diperbarui',
                });
            } else {
                await reportsApi.create(data);
                toast({
                    title: 'Berhasil',
                    description: 'Laporan berhasil dibuat',
                });
            }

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

    const generatePeriods = () => {
        const periods = [];
        const currentYear = new Date().getFullYear();
        for (let year = currentYear; year >= currentYear - 2; year--) {
            for (let month = 12; month >= 1; month--) {
                periods.push({
                    value: `${year}-${month.toString().padStart(2, '0')}`,
                    label: `${year} - ${new Date(year, month - 1).toLocaleString('id-ID', { month: 'long' })}`,
                });
            }
        }
        return periods;
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>
                        {report ? 'Edit Laporan' : 'Buat Laporan Baru'}
                    </DialogTitle>
                    <DialogDescription>
                        {report
                            ? 'Perbarui data laporan supervisi'
                            : 'Buat laporan hasil supervisi'}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="supervisorId">Supervisor *</Label>
                            <Select
                                value={watch('supervisorId')}
                                onValueChange={(value) => setValue('supervisorId', value)}
                                disabled={user?.role === 'SUPERVISOR'}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih supervisor" />
                                </SelectTrigger>
                                <SelectContent>
                                    {supervisors.map((supervisor) => (
                                        <SelectItem key={supervisor.id} value={supervisor.id}>
                                            {supervisor.user?.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.supervisorId && (
                                <p className="text-sm text-red-500">{errors.supervisorId.message}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="teacherId">Guru *</Label>
                            <Select
                                value={watch('teacherId')}
                                onValueChange={(value) => setValue('teacherId', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih guru" />
                                </SelectTrigger>
                                <SelectContent>
                                    {teachers.map((teacher) => (
                                        <SelectItem key={teacher.id} value={teacher.id}>
                                            {teacher.user?.name} - {teacher.subject}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.teacherId && (
                                <p className="text-sm text-red-500">{errors.teacherId.message}</p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="title">Judul Laporan *</Label>
                        <Input
                            {...register('title')}
                            id="title"
                            placeholder="Contoh: Laporan Supervisi Semester 1 2024"
                        />
                        {errors.title && (
                            <p className="text-sm text-red-500">{errors.title.message}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="period">Periode *</Label>
                            <Select
                                value={watch('period')}
                                onValueChange={(value) => setValue('period', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih periode" />
                                </SelectTrigger>
                                <SelectContent>
                                    {generatePeriods().map((period) => (
                                        <SelectItem key={period.value} value={period.value}>
                                            {period.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.period && (
                                <p className="text-sm text-red-500">{errors.period.message}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="averageScore">Rata-rata Skor (0-100)</Label>
                            <Input
                                {...register('averageScore', { valueAsNumber: true })}
                                id="averageScore"
                                type="number"
                                min="0"
                                max="100"
                                step="0.1"
                                placeholder="85.5"
                            />
                            {errors.averageScore && (
                                <p className="text-sm text-red-500">{errors.averageScore.message}</p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="content">Konten Laporan *</Label>
                        <Textarea
                            {...register('content')}
                            id="content"
                            placeholder="Tulis laporan supervisi secara lengkap..."
                            rows={8}
                            className="font-mono text-sm"
                        />
                        {errors.content && (
                            <p className="text-sm text-red-500">{errors.content.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="recommendations">Rekomendasi</Label>
                        <Textarea
                            {...register('recommendations')}
                            id="recommendations"
                            placeholder="Tulis rekomendasi untuk perbaikan..."
                            rows={3}
                        />
                        {errors.recommendations && (
                            <p className="text-sm text-red-500">{errors.recommendations.message}</p>
                        )}
                    </div>

                    {report && (
                        <div className="space-y-2">
                            <Label htmlFor="status">Status *</Label>
                            <Select
                                value={watch('status')}
                                onValueChange={(value: any) => setValue('status', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="DRAFT">Draft</SelectItem>
                                    <SelectItem value="PUBLISHED">Published</SelectItem>
                                    <SelectItem value="ARCHIVED">Archived</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.status && (
                                <p className="text-sm text-red-500">{errors.status.message}</p>
                            )}
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={loading}
                        >
                            Batal
                        </Button>
                        <Button type="submit" loading={loading}>
                            {report ? 'Perbarui' : 'Simpan'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}