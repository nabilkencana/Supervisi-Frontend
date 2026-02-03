'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Supervision } from '../../lib/types';
import { supervisionsApi } from '../../lib/api/supervisions-api';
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
import { Calendar } from '../../components/ui/calendar';
import { useToast } from '../../lib/hooks/use-toast';

const supervisionSchema = z.object({
    supervisorId: z.string().min(1, 'Supervisor harus dipilih'),
    teacherId: z.string().min(1, 'Guru harus dipilih'),
    type: z.enum(['OFFLINE', 'ONLINE', 'HYBRID']),
    date: z.string().min(1, 'Tanggal harus diisi'),
    notes: z.string().optional(),
    status: z.enum(['PENDING', 'COMPLETED', 'RESCHEDULED', 'CANCELLED']).default('PENDING'),
});

type SupervisionFormData = z.infer<typeof supervisionSchema>;

interface SupervisionFormProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    supervision?: Supervision | null;
    onSuccess: () => void;
}

export function SupervisionForm({
    open,
    onOpenChange,
    supervision,
    onSuccess,
}: SupervisionFormProps) {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [teachers, setTeachers] = useState<any[]>([]);
    const [supervisors, setSupervisors] = useState<any[]>([]);
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(
        supervision?.date ? new Date(supervision.date) : new Date()
    );

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
        reset,
    } = useForm({
        resolver: zodResolver(supervisionSchema),
        defaultValues: supervision || {
            supervisorId: '',
            teacherId: '',
            type: 'OFFLINE',
            date: new Date().toISOString(),
            notes: '',
            status: 'PENDING',
        },
    });

    useEffect(() => {
        if (open) {
            fetchData();
            if (supervision) {
                reset(supervision);
                setSelectedDate(new Date(supervision.date));
            } else {
                reset({
                    supervisorId: '',
                    teacherId: '',
                    type: 'OFFLINE',
                    date: new Date().toISOString(),
                    notes: '',
                    status: 'PENDING',
                });
                setSelectedDate(new Date());
            }
        }
    }, [open, supervision, reset]);

    const fetchData = async () => {
        try {
            const [teachersRes, supervisorsRes] = await Promise.all([
                teachersApi.getAll(0, 100),
                supervisorsApi.getAll(0, 100),
            ]);

            setTeachers(teachersRes?.data ?? []);
            setSupervisors(supervisorsRes?.data ?? []);

        } catch (error) {
            console.error('Error fetching data:', error);
            setTeachers([]);
            setSupervisors([]);
        }
    };


    const onSubmit = async (data: SupervisionFormData) => {
        try {
            setLoading(true);

            if (supervision) {
                await supervisionsApi.update(supervision.id, data);
                toast({
                    title: 'Berhasil',
                    description: 'Supervisi berhasil diperbarui',
                });
            } else {
                await supervisionsApi.create(data);
                toast({
                    title: 'Berhasil',
                    description: 'Supervisi berhasil dibuat',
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

    const handleDateSelect = (date: Date | undefined) => {
        setSelectedDate(date);
        if (date) {
            setValue('date', date.toISOString());
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>
                        {supervision ? 'Edit Supervisi' : 'Buat Supervisi Baru'}
                    </DialogTitle>
                    <DialogDescription>
                        {supervision
                            ? 'Perbarui data supervisi'
                            : 'Buat jadwal supervisi baru'}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="supervisorId">Supervisor *</Label>
                            <Select
                                value={watch('supervisorId')}
                                onValueChange={(value) => setValue('supervisorId', value)}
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
                        <Label htmlFor="type">Tipe Supervisi *</Label>
                        <Select
                            value={watch('type')}
                            onValueChange={(value: any) => setValue('type', value)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih tipe" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="OFFLINE">Offline</SelectItem>
                                <SelectItem value="ONLINE">Online</SelectItem>
                                <SelectItem value="HYBRID">Hybrid</SelectItem>
                            </SelectContent>
                        </Select>
                        {errors.type && (
                            <p className="text-sm text-red-500">{errors.type.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label>Tanggal Supervisi *</Label>
                        <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={handleDateSelect}
                            className="rounded-md border"
                        />
                        {selectedDate && (
                            <div className="text-sm text-muted-foreground">
                                Dipilih: {selectedDate.toLocaleDateString('id-ID')}
                            </div>
                        )}
                        {errors.date && (
                            <p className="text-sm text-red-500">{errors.date.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="notes">Catatan</Label>
                        <Textarea
                            {...register('notes')}
                            id="notes"
                            placeholder="Tambahkan catatan atau agenda supervisi..."
                            rows={3}
                        />
                        {errors.notes && (
                            <p className="text-sm text-red-500">{errors.notes.message}</p>
                        )}
                    </div>

                    {supervision && (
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
                                    <SelectItem value="PENDING">Pending</SelectItem>
                                    <SelectItem value="COMPLETED">Selesai</SelectItem>
                                    <SelectItem value="RESCHEDULED">Reschedule</SelectItem>
                                    <SelectItem value="CANCELLED">Dibatalkan</SelectItem>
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
                            {supervision ? 'Perbarui' : 'Simpan'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}