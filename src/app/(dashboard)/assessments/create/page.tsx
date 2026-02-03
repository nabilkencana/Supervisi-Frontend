'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuthStore } from '../../../lib/store/auth-store';
import { assessmentsApi } from '../../../lib/api/assessments-api';
import { supervisionsApi } from '../../../lib/api/supervisions-api';
import { teachersApi } from '../../../lib/api/teachers-api';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../../../components/ui/select';
import { useToast } from '../../../lib/hooks/use-toast';
import { ArrowLeft, Plus, Save } from 'lucide-react';
import Link from 'next/link';

const assessmentSchema = z.object({
    supervisionId: z.string().min(1, 'Supervisi harus dipilih'),
    teacherId: z.string().min(1, 'Guru harus dipilih'),
    aspectName: z.string().min(1, 'Nama aspek harus diisi'),
    score: z.number().min(1).max(5, 'Skor harus antara 1-5'),
    feedback: z.string().optional(),
});

type AssessmentFormData = z.infer<typeof assessmentSchema>;

export default function CreateAssessmentPage() {
    const router = useRouter();
    const { user } = useAuthStore();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [supervisions, setSupervisions] = useState<any[]>([]);
    const [teachers, setTeachers] = useState<any[]>([]);
    const [aspects, setAspects] = useState([
        'Lesson Planning',
        'Classroom Management',
        'Teaching Methods',
        'Student Engagement',
        'Assessment Techniques',
        'Content Knowledge',
        'Communication Skills',
        'Professionalism',
        'Technology Integration',
        'Differentiation',
    ]);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
    } = useForm<AssessmentFormData>({
        resolver: zodResolver(assessmentSchema),
        defaultValues: {
            supervisionId: '',
            teacherId: '',
            aspectName: '',
            score: 3,
            feedback: '',
        },
    });

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user]);

    const fetchData = async () => {
        try {
            const supervisionsRes = await supervisionsApi.getAll(0, 100, {
                supervisorId: user?.id,
                status: 'COMPLETED',
            });

            console.log('SUPERVISIONS RAW:', supervisionsRes);

            setSupervisions(supervisionsRes?.data ?? []);

            const teachersRes = await teachersApi.getAll(0, 100);

            console.log('TEACHERS RAW:', teachersRes);

            setTeachers(teachersRes?.data ?? []);

        } catch (error) {
            console.error('Error fetching data:', error);
            setSupervisions([]);
            setTeachers([]);
        }
    };


    const onSubmit = async (data: AssessmentFormData) => {
        try {
            setLoading(true);
            await assessmentsApi.create(data);

            toast({
                title: 'Berhasil',
                description: 'Penilaian berhasil dibuat',
            });

            router.push('/assessments');
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Gagal membuat penilaian',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleTeacherChange = (teacherId: string) => {
        setValue('teacherId', teacherId);
    };

    const handleSupervisionChange = (supervisionId: string) => {
        const supervision = supervisions.find(s => s.id === supervisionId);
        if (supervision) {
            setValue('supervisionId', supervisionId);
            setValue('teacherId', supervision.teacherId);
        }
    };

    const handleCreateMultiple = () => {
        const currentData = watch();
        const multipleData = aspects.map(aspect => ({
            ...currentData,
            aspectName: aspect,
            score: currentData.score,
            feedback: currentData.feedback || '',
        }));

        // You can implement multiple creation logic here
        console.log('Multiple assessments:', multipleData);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/assessments">
                    <Button variant="outline" size="icon">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Buat Penilaian Baru</h1>
                    <p className="text-muted-foreground">
                        Buat penilaian untuk hasil supervisi pengajaran
                    </p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                <div className="md:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Form Penilaian</CardTitle>
                            <CardDescription>
                                Isi data penilaian dengan lengkap dan benar
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="supervisionId">Supervisi *</Label>
                                        <Select onValueChange={handleSupervisionChange}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Pilih supervisi" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {supervisions.map((supervision) => (
                                                    <SelectItem key={supervision.id} value={supervision.id}>
                                                        {new Date(supervision.date).toLocaleDateString('id-ID')} - {supervision.teacher?.user?.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.supervisionId && (
                                            <p className="text-sm text-red-500">{errors.supervisionId.message}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="teacherId">Guru *</Label>
                                        <Select onValueChange={handleTeacherChange} value={watch('teacherId')}>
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
                                    <Label htmlFor="aspectName">Aspek Penilaian *</Label>
                                    <Select onValueChange={(value) => setValue('aspectName', value)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Pilih aspek penilaian" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {aspects.map((aspect) => (
                                                <SelectItem key={aspect} value={aspect}>
                                                    {aspect}
                                                </SelectItem>
                                            ))}
                                            <SelectItem value="custom">Lainnya (custom)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {watch('aspectName') === 'custom' && (
                                        <Input
                                            {...register('aspectName')}
                                            placeholder="Masukkan nama aspek custom"
                                        />
                                    )}
                                    {errors.aspectName && (
                                        <p className="text-sm text-red-500">{errors.aspectName.message}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="score">Skor (1-5) *</Label>
                                    <div className="flex items-center gap-4">
                                        <Select
                                            onValueChange={(value) => setValue('score', parseInt(value))}
                                            defaultValue="3"
                                        >
                                            <SelectTrigger className="w-32">
                                                <SelectValue placeholder="Pilih skor" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {[1, 2, 3, 4, 5].map((score) => (
                                                    <SelectItem key={score} value={score.toString()}>
                                                        {score} - {score === 1 ? 'Sangat Kurang' :
                                                            score === 2 ? 'Kurang' :
                                                                score === 3 ? 'Cukup' :
                                                                    score === 4 ? 'Baik' : 'Sangat Baik'}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <div className="flex text-2xl text-yellow-500">
                                            {'★'.repeat(watch('score'))}
                                            {'☆'.repeat(5 - watch('score'))}
                                        </div>
                                    </div>
                                    {errors.score && (
                                        <p className="text-sm text-red-500">{errors.score.message}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="feedback">Feedback</Label>
                                    <Textarea
                                        {...register('feedback')}
                                        id="feedback"
                                        placeholder="Masukkan feedback untuk guru..."
                                        rows={4}
                                    />
                                    {errors.feedback && (
                                        <p className="text-sm text-red-500">{errors.feedback.message}</p>
                                    )}
                                </div>

                                <div className="flex justify-between pt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => router.push('/assessments')}
                                        disabled={loading}
                                    >
                                        Batal
                                    </Button>
                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            onClick={handleCreateMultiple}
                                            disabled={loading}
                                        >
                                            <Plus className="mr-2 h-4 w-4" />
                                            Buat Multiple
                                        </Button>
                                        <Button type="submit" loading={loading}>
                                            <Save className="mr-2 h-4 w-4" />
                                            Simpan Penilaian
                                        </Button>
                                    </div>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Petunjuk</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="space-y-1">
                                <h4 className="font-medium">Skor Penilaian:</h4>
                                <ul className="text-sm text-muted-foreground space-y-1">
                                    <li>5: Sangat Baik (Excellent)</li>
                                    <li>4: Baik (Good)</li>
                                    <li>3: Cukup (Average)</li>
                                    <li>2: Kurang (Poor)</li>
                                    <li>1: Sangat Kurang (Very Poor)</li>
                                </ul>
                            </div>
                            <div className="space-y-1">
                                <h4 className="font-medium">Tips Feedback:</h4>
                                <ul className="text-sm text-muted-foreground space-y-1">
                                    <li>Spesifik dan jelas</li>
                                    <li>Berikan contoh konkret</li>
                                    <li>Sertakan saran perbaikan</li>
                                    <li>Gunakan bahasa yang membangun</li>
                                </ul>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Aspek Penilaian Standar</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {aspects.map((aspect) => (
                                    <div key={aspect} className="text-sm p-2 border rounded hover:bg-muted cursor-pointer">
                                        {aspect}
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}