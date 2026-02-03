'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Teacher } from '../../lib/types';
import { teachersApi } from '../../lib/api/teachers-api';
import { Button } from '../../components/ui/button';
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

const teacherSchema = z.object({
    userId: z.string().min(1, 'User ID diperlukan'),
    nip: z.string().min(1, 'NIP diperlukan'),
    subject: z.string().min(1, 'Mata pelajaran diperlukan'),
    classroom: z.string().optional(),
});

type TeacherFormData = z.infer<typeof teacherSchema>;

interface TeacherFormProps {
    teacher?: Teacher | null;
    onSuccess: () => void;
    onCancel: () => void;
}

export function TeacherForm({ teacher, onSuccess, onCancel }: TeacherFormProps) {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState<any[]>([]);
    const [searchUser, setSearchUser] = useState('');

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
    } = useForm<TeacherFormData>({
        resolver: zodResolver(teacherSchema),
        defaultValues: teacher || {
            userId: '',
            nip: '',
            subject: '',
            classroom: '',
        },
    });

    useEffect(() => {
        if (teacher) {
            setValue('userId', teacher.userId);
            setValue('nip', teacher.nip);
            setValue('subject', teacher.subject);
            setValue('classroom', teacher.classroom || '');
        }
    }, [teacher, setValue]);

    const onSubmit = async (data: TeacherFormData) => {
        try {
            setLoading(true);

            if (teacher) {
                await teachersApi.update(teacher.id, data);
                toast({
                    title: 'Berhasil',
                    description: 'Data guru berhasil diperbarui',
                });
            } else {
                await teachersApi.create(data);
                toast({
                    title: 'Berhasil',
                    description: 'Guru baru berhasil ditambahkan',
                });
            }

            onSuccess();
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

    const subjects = [
        'Mathematics',
        'Physics',
        'Chemistry',
        'Biology',
        'English',
        'Indonesian',
        'History',
        'Geography',
        'Economics',
        'Art',
        'Physical Education',
        'Computer Science',
    ];

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="nip">NIP *</Label>
                    <Input
                        id="nip"
                        {...register('nip')}
                        placeholder="1234567890"
                        disabled={loading}
                    />
                    {errors.nip && (
                        <p className="text-sm text-red-500">{errors.nip.message}</p>
                    )}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="subject">Mata Pelajaran *</Label>
                    <Select
                        value={watch('subject')}
                        onValueChange={(value) => setValue('subject', value)}
                        disabled={loading}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Pilih mata pelajaran" />
                        </SelectTrigger>
                        <SelectContent>
                            {subjects.map((subject) => (
                                <SelectItem key={subject} value={subject}>
                                    {subject}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {errors.subject && (
                        <p className="text-sm text-red-500">{errors.subject.message}</p>
                    )}
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="classroom">Kelas</Label>
                <Input
                    id="classroom"
                    {...register('classroom')}
                    placeholder="10A, 11B, etc."
                    disabled={loading}
                />
                {errors.classroom && (
                    <p className="text-sm text-red-500">{errors.classroom.message}</p>
                )}
            </div>

            <div className="space-y-2">
                <Label htmlFor="userId">User ID *</Label>
                <div className="space-y-2">
                    <Input
                        id="userId"
                        {...register('userId')}
                        placeholder="ID user dari sistem"
                        disabled={loading}
                    />
                    <p className="text-xs text-muted-foreground">
                        User ID harus sudah terdaftar di sistem dengan role TEACHER
                    </p>
                </div>
                {errors.userId && (
                    <p className="text-sm text-red-500">{errors.userId.message}</p>
                )}
            </div>

            <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
                    Batal
                </Button>
                <Button type="submit" loading={loading}>
                    {teacher ? 'Perbarui' : 'Simpan'}
                </Button>
            </div>
        </form>
    );
}