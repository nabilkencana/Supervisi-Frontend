'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Schedule } from '../../lib/types';
import { schedulesApi } from '../../lib/api/schedules-api';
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
import { Popover, PopoverContent, PopoverTrigger } from '../../components/ui/popover';
import { Calendar as CalendarIcon, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { useToast } from '../../lib/hooks/use-toast';

const scheduleSchema = z.object({
    supervisorId: z.string().min(1, 'Supervisor harus dipilih'),
    teacherId: z.string().min(1, 'Guru harus dipilih'),
    scheduledDate: z.string().min(1, 'Tanggal harus diisi'),
    type: z.enum(['CLASS_OBSERVATION', 'MEETING', 'WORKSHOP', 'EVALUATION']),
    location: z.string().optional(),
    description: z.string().optional(),
    status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'RESCHEDULED']).default('SCHEDULED'),
});

type ScheduleFormData = z.infer<typeof scheduleSchema>;

interface ScheduleFormProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    schedule?: Schedule | null;
    onSuccess: () => void;
}

export function ScheduleForm({
    open,
    onOpenChange,
    schedule,
    onSuccess,
}: ScheduleFormProps) {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [teachers, setTeachers] = useState<any[]>([]);
    const [supervisors, setSupervisors] = useState<any[]>([]);
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(
        schedule?.scheduledDate ? new Date(schedule.scheduledDate) : new Date()
    );
    const [selectedTime, setSelectedTime] = useState<string>(
        schedule?.scheduledDate
            ? format(new Date(schedule.scheduledDate), 'HH:mm')
            : '10:00'
    );

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
        reset,
    } = useForm({
        resolver: zodResolver(scheduleSchema),
        defaultValues: schedule || {
            supervisorId: '',
            teacherId: '',
            scheduledDate: new Date().toISOString(),
            type: 'CLASS_OBSERVATION',
            location: '',
            description: '',
            status: 'SCHEDULED',
        },
    });

    useEffect(() => {
        if (open) {
            fetchData();
            if (schedule) {
                reset(schedule);
                setSelectedDate(new Date(schedule.scheduledDate));
                setSelectedTime(format(new Date(schedule.scheduledDate), 'HH:mm'));
            } else {
                reset({
                    supervisorId: '',
                    teacherId: '',
                    scheduledDate: new Date().toISOString(),
                    type: 'CLASS_OBSERVATION',
                    location: '',
                    description: '',
                    status: 'SCHEDULED',
                });
                setSelectedDate(new Date());
                setSelectedTime('10:00');
            }
        }
    }, [open, schedule, reset]);

    const fetchData = async () => {
        try {
            const [teachersRes, supervisorsRes] = await Promise.all([
                teachersApi.getAll(0, 100),
                supervisorsApi.getAll(0, 100),
            ]);

            // PaginatedResponse<T> sudah ada .data
            setTeachers(teachersRes?.data ?? []);
            setSupervisors(supervisorsRes?.data ?? []);
        } catch (error) {
            console.error('Error fetching data:', error);
            setTeachers([]);
            setSupervisors([]);
        }
    };


    const onSubmit = async (data: ScheduleFormData) => {
        try {
            setLoading(true);

            // Combine date and time
            if (selectedDate && selectedTime) {
                const [hours, minutes] = selectedTime.split(':').map(Number);
                const dateWithTime = new Date(selectedDate);
                dateWithTime.setHours(hours, minutes, 0, 0);
                data.scheduledDate = dateWithTime.toISOString();
            }

            if (schedule) {
                await schedulesApi.update(schedule.id, data);
                toast({
                    title: 'Berhasil',
                    description: 'Jadwal berhasil diperbarui',
                });
            } else {
                await schedulesApi.create(data);
                toast({
                    title: 'Berhasil',
                    description: 'Jadwal berhasil dibuat',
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
        updateDateTime();
    };

    const handleTimeChange = (time: string) => {
        setSelectedTime(time);
        updateDateTime();
    };

    const updateDateTime = () => {
        if (selectedDate && selectedTime) {
            const [hours, minutes] = selectedTime.split(':').map(Number);
            const dateWithTime = new Date(selectedDate);
            dateWithTime.setHours(hours, minutes, 0, 0);
            setValue('scheduledDate', dateWithTime.toISOString());
        }
    };

    const generateTimeOptions = () => {
        const options = [];
        for (let hour = 7; hour <= 17; hour++) {
            for (let minute = 0; minute < 60; minute += 30) {
                const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
                options.push(time);
            }
        }
        return options;
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>
                        {schedule ? 'Edit Jadwal' : 'Buat Jadwal Baru'}
                    </DialogTitle>
                    <DialogDescription>
                        {schedule
                            ? 'Perbarui data jadwal supervisi'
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

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Tanggal *</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start text-left font-normal"
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {selectedDate ? (
                                            format(selectedDate, 'dd MMMM yyyy', { locale: id })
                                        ) : (
                                            <span>Pilih tanggal</span>
                                        )}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar
                                        mode="single"
                                        selected={selectedDate}
                                        onSelect={handleDateSelect}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>

                        <div className="space-y-2">
                            <Label>Waktu *</Label>
                            <Select value={selectedTime} onValueChange={handleTimeChange}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih waktu" />
                                </SelectTrigger>
                                <SelectContent>
                                    {generateTimeOptions().map((time) => (
                                        <SelectItem key={time} value={time}>
                                            {time}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="type">Tipe Kegiatan *</Label>
                        <Select
                            value={watch('type')}
                            onValueChange={(value: any) => setValue('type', value)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih tipe" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="CLASS_OBSERVATION">Observasi Kelas</SelectItem>
                                <SelectItem value="MEETING">Pertemuan</SelectItem>
                                <SelectItem value="WORKSHOP">Workshop</SelectItem>
                                <SelectItem value="EVALUATION">Evaluasi</SelectItem>
                            </SelectContent>
                        </Select>
                        {errors.type && (
                            <p className="text-sm text-red-500">{errors.type.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="location">Lokasi</Label>
                        <Input
                            {...register('location')}
                            id="location"
                            placeholder="Contoh: Ruang Guru, Kelas 10A, Zoom Meeting"
                        />
                        {errors.location && (
                            <p className="text-sm text-red-500">{errors.location.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Deskripsi / Agenda</Label>
                        <Textarea
                            {...register('description')}
                            id="description"
                            placeholder="Deskripsi kegiatan atau agenda pertemuan..."
                            rows={3}
                        />
                        {errors.description && (
                            <p className="text-sm text-red-500">{errors.description.message}</p>
                        )}
                    </div>

                    {schedule && (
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
                                    <SelectItem value="SCHEDULED">Terjadwal</SelectItem>
                                    <SelectItem value="IN_PROGRESS">Dalam Proses</SelectItem>
                                    <SelectItem value="COMPLETED">Selesai</SelectItem>
                                    <SelectItem value="CANCELLED">Dibatalkan</SelectItem>
                                    <SelectItem value="RESCHEDULED">Reschedule</SelectItem>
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
                            {schedule ? 'Perbarui' : 'Simpan'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}