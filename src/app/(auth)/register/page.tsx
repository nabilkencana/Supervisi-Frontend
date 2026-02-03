'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuthStore } from '../../lib/store/auth-store';
import { authApi } from '../../lib/api/auth-api';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../components/ui/card';
import { Alert, AlertDescription } from '../../components/ui/alert';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../../components/ui/select';
import { UserPlus, Mail, User, Lock, Phone } from 'lucide-react';

const registerSchema = z.object({
    email: z.string().email('Email tidak valid'),
    name: z.string().min(3, 'Nama minimal 3 karakter'),
    password: z.string().min(6, 'Password minimal 6 karakter'),
    confirmPassword: z.string().min(6, 'Konfirmasi password minimal 6 karakter'),
    role: z.enum(['ADMIN', 'SUPERVISOR', 'TEACHER']),
    phone: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Password tidak cocok",
    path: ["confirmPassword"],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
    const router = useRouter();
    const { setLoading, setError, isLoading, error } = useAuthStore();
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            email: '',
            name: '',
            password: '',
            confirmPassword: '',
            role: 'TEACHER',
            phone: '',
        },
    });

    const onSubmit = async (data: RegisterFormData) => {
        try {
            setLoading(true);
            setError(null);

            const { confirmPassword, ...registerData } = data;
            await authApi.register(registerData);

            // Auto login after registration
            const loginResponse = await authApi.login({
                email: data.email,
                password: data.password,
            });

            useAuthStore.getState().login(loginResponse.access_token, loginResponse.user);
            localStorage.setItem('token', loginResponse.access_token);
            localStorage.setItem('user', JSON.stringify(loginResponse.user));

            // Redirect based on role
            switch (loginResponse.user.role) {
                case 'ADMIN':
                    router.push('/dashboard');
                    break;
                case 'SUPERVISOR':
                    router.push('/supervisions');
                    break;
                case 'TEACHER':
                    router.push('/assessments');
                    break;
                default:
                    router.push('/dashboard');
            }
        } catch (err: any) {
            setError(err.message || 'Registrasi gagal. Periksa data Anda.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl mb-4">
                        <UserPlus className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Supervisi Moklet</h1>
                    <p className="text-gray-600">Buat akun baru</p>
                </div>

                <Card className="border shadow-lg">
                    <CardHeader className="space-y-1">
                        <CardTitle className="text-2xl text-center">Daftar Akun</CardTitle>
                        <CardDescription className="text-center">
                            Isi data diri untuk membuat akun baru
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            {error && (
                                <Alert variant="destructive">
                                    <AlertDescription>{error}</AlertDescription>
                                </Alert>
                            )}

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Nama Lengkap</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                    <Input
                                        {...register('name')}
                                        placeholder="John Doe"
                                        className="pl-10"
                                        disabled={isLoading}
                                    />
                                </div>
                                {errors.name && (
                                    <p className="text-sm text-red-500">{errors.name.message}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                    <Input
                                        {...register('email')}
                                        type="email"
                                        placeholder="nama../..email.com"
                                        className="pl-10"
                                        disabled={isLoading}
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-sm text-red-500">{errors.email.message}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                        <Input
                                            {...register('password')}
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder="••••••••"
                                            className="pl-10"
                                            disabled={isLoading}
                                        />
                                    </div>
                                    {errors.password && (
                                        <p className="text-sm text-red-500">{errors.password.message}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Konfirmasi</label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                        <Input
                                            {...register('confirmPassword')}
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder="••••••••"
                                            className="pl-10"
                                            disabled={isLoading}
                                        />
                                    </div>
                                    {errors.confirmPassword && (
                                        <p className="text-sm text-red-500">{errors.confirmPassword.message}</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="showPassword"
                                    checked={showPassword}
                                    onChange={(e) => setShowPassword(e.target.checked)}
                                    className="mr-2"
                                />
                                <label htmlFor="showPassword" className="text-sm text-gray-600">
                                    Tampilkan password
                                </label>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Peran (Role)</label>
                                <Select
                                    value={watch('role')}
                                    onValueChange={(value: any) => setValue('role', value)}
                                    disabled={isLoading}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih peran" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="TEACHER">Guru</SelectItem>
                                        <SelectItem value="SUPERVISOR">Supervisor</SelectItem>
                                        <SelectItem value="ADMIN">Administrator</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.role && (
                                    <p className="text-sm text-red-500">{errors.role.message}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Nomor Telepon (Opsional)</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                    <Input
                                        {...register('phone')}
                                        type="tel"
                                        placeholder="081234567890"
                                        className="pl-10"
                                        disabled={isLoading}
                                    />
                                </div>
                                {errors.phone && (
                                    <p className="text-sm text-red-500">{errors.phone.message}</p>
                                )}
                            </div>

                            <div className="text-xs text-gray-500 space-y-1">
                                <p>Dengan mendaftar, Anda menyetujui:</p>
                                <ul className="list-disc list-inside pl-2">
                                    <li>Ketentuan penggunaan layanan</li>
                                    <li>Kebijakan privasi data</li>
                                    <li>Penggunaan data untuk keperluan supervisi</li>
                                </ul>
                            </div>

                            <Button type="submit" className="w-full" loading={isLoading}>
                                {isLoading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
                            </Button>
                        </form>
                    </CardContent>
                    <CardFooter className="flex flex-col space-y-4">
                        <div className="text-center text-sm">
                            <span className="text-gray-600">Sudah punya akun? </span>
                            <Link href="/login" className="text-primary font-medium hover:underline">
                                Masuk di sini
                            </Link>
                        </div>
                        <div className="text-center text-xs text-gray-500">
                            <p>© 2024 Supervisi Moklet. Hak cipta dilindungi.</p>
                        </div>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}