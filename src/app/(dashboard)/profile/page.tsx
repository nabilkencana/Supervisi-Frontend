'use client';

import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../lib/store/auth-store';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Badge } from '../../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../../components/ui/avatar';
import { Separator } from '../../components/ui/separator';
import { useToast } from '../../lib/hooks/use-toast';
import {
    User,
    Mail,
    Phone,
    Calendar,
    Shield,
    Edit2,
    Save,
    Camera,
    Lock,
    LogOut,
    Bell,
    Globe,
    FileText
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function ProfilePage() {
    const { user, logout } = useAuthStore();
    const { toast } = useToast();
    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        bio: '',
    });

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || '',
                bio: '',
            });
        }
    }, [user]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSaveProfile = async () => {
        try {
            setLoading(true);
            // Here you would typically make an API call to update the profile
            // await authApi.updateProfile(formData);

            toast({
                title: 'Berhasil',
                description: 'Profil berhasil diperbarui',
            });
            setEditing(false);
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Gagal memperbarui profil',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        window.location.href = '/login';
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    const getRoleBadgeColor = (role: string) => {
        const colors = {
            ADMIN: 'bg-red-100 text-red-800',
            SUPERVISOR: 'bg-blue-100 text-blue-800',
            TEACHER: 'bg-green-100 text-green-800',
        };
        return colors[role as keyof typeof colors] || 'bg-gray-100 text-gray-800';
    };

    if (!user) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-4 text-gray-600">Memuat profil...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Profil Pengguna</h1>
                    <p className="text-muted-foreground">
                        Kelola informasi profil dan preferensi akun
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        Keluar
                    </Button>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {/* Left Column - Profile Info */}
                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Informasi Profil</CardTitle>
                                    <CardDescription>
                                        Informasi pribadi dan kontak
                                    </CardDescription>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setEditing(!editing)}
                                >
                                    {editing ? (
                                        <>
                                            <Save className="mr-2 h-4 w-4" />
                                            Simpan
                                        </>
                                    ) : (
                                        <>
                                            <Edit2 className="mr-2 h-4 w-4" />
                                            Edit
                                        </>
                                    )}
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center gap-6">
                                <div className="relative">
                                    <Avatar className="h-24 w-24">
                                        <AvatarImage src={user.profileImage} />
                                        <AvatarFallback className="text-lg">
                                            {getInitials(user.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    {editing && (
                                        <Button
                                            size="icon"
                                            className="absolute bottom-0 right-0 h-8 w-8 rounded-full"
                                        >
                                            <Camera className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <div>
                                        {editing ? (
                                            <Input
                                                name="name"
                                                value={formData.name}
                                                onChange={handleInputChange}
                                                className="text-2xl font-bold"
                                            />
                                        ) : (
                                            <h2 className="text-2xl font-bold">{user.name}</h2>
                                        )}
                                        <div className="flex items-center gap-2 mt-1">
                                            <Badge className={getRoleBadgeColor(user.role)}>
                                                {user.role}
                                            </Badge>
                                            <span className="text-sm text-muted-foreground">
                                                {user.isActive ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <Separator />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="flex items-center gap-2">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        Email
                                    </Label>
                                    {editing ? (
                                        <Input
                                            id="email"
                                            name="email"
                                            type="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                        />
                                    ) : (
                                        <div className="text-sm">{user.email}</div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="phone" className="flex items-center gap-2">
                                        <Phone className="h-4 w-4 text-muted-foreground" />
                                        Telepon
                                    </Label>
                                    {editing ? (
                                        <Input
                                            id="phone"
                                            name="phone"
                                            type="tel"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            placeholder="081234567890"
                                        />
                                    ) : (
                                        <div className="text-sm">{user.phone || '-'}</div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        Bergabung Sejak
                                    </Label>
                                    <div className="text-sm">
                                        {user.createdAt
                                            ? format(new Date(user.createdAt), 'dd MMMM yyyy', { locale: id })
                                            : '-'
                                        }
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="flex items-center gap-2">
                                        <Shield className="h-4 w-4 text-muted-foreground" />
                                        Status Akun
                                    </Label>
                                    <div className="text-sm">
                                        <Badge variant={user.isActive ? "default" : "secondary"}>
                                            {user.isActive ? 'Aktif' : 'Nonaktif'}
                                        </Badge>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="bio" className="flex items-center gap-2">
                                    <User className="h-4 w-4 text-muted-foreground" />
                                    Bio
                                </Label>
                                {editing ? (
                                    <Textarea
                                        id="bio"
                                        name="bio"
                                        value={formData.bio}
                                        onChange={handleInputChange}
                                        placeholder="Tulis tentang diri Anda..."
                                        rows={3}
                                    />
                                ) : (
                                    <div className="text-sm text-muted-foreground">
                                        {formData.bio || 'Belum ada bio'}
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Additional Info based on role */}
                    {user.role === 'TEACHER' && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Informasi Guru</CardTitle>
                                <CardDescription>
                                    Data mengajar dan spesialisasi
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Mata Pelajaran</Label>
                                        <div className="text-sm">-</div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Kelas</Label>
                                        <div className="text-sm">-</div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Total Supervisi</Label>
                                        <div className="text-sm">-</div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Rata-rata Nilai</Label>
                                        <div className="text-sm">-</div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {user.role === 'SUPERVISOR' && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Informasi Supervisor</CardTitle>
                                <CardDescription>
                                    Data supervisi dan penugasan
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Spesialisasi</Label>
                                        <div className="text-sm">-</div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Guru yang Dibimbing</Label>
                                        <div className="text-sm">-</div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Total Supervisi</Label>
                                        <div className="text-sm">-</div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Laporan Dibuat</Label>
                                        <div className="text-sm">-</div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Right Column - Settings & Actions */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Keamanan</CardTitle>
                            <CardDescription>
                                Kelola keamanan akun
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <Button variant="outline" className="w-full justify-start">
                                <Lock className="mr-2 h-4 w-4" />
                                Ubah Password
                            </Button>
                            <Button variant="outline" className="w-full justify-start">
                                <Shield className="mr-2 h-4 w-4" />
                                Keamanan 2-Faktor
                            </Button>
                            <Button variant="outline" className="w-full justify-start">
                                <Globe className="mr-2 h-4 w-4" />
                                Aktivitas Login
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Notifikasi</CardTitle>
                            <CardDescription>
                                Pengaturan pemberitahuan
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Email Notifikasi</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Kirim notifikasi via email
                                    </p>
                                </div>
                                <Button size="sm" variant="outline">Aktif</Button>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Pengingat Jadwal</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Kirim pengingat jadwal
                                    </p>
                                </div>
                                <Button size="sm" variant="outline">Aktif</Button>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Update Laporan</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Notifikasi update laporan
                                    </p>
                                </div>
                                <Button size="sm" variant="outline">Aktif</Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Ekspor Data</CardTitle>
                            <CardDescription>
                                Unduh data akun Anda
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <Button variant="outline" className="w-full justify-start">
                                <FileText className="mr-2 h-4 w-4" />
                                Data Profil
                            </Button>
                            <Button variant="outline" className="w-full justify-start">
                                <FileText className="mr-2 h-4 w-4" />
                                Riwayat Aktivitas
                            </Button>
                            <Button variant="outline" className="w-full justify-start">
                                <FileText className="mr-2 h-4 w-4" />
                                Semua Data
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Aksi Berbahaya</CardTitle>
                            <CardDescription>
                                Tindakan yang tidak dapat dibatalkan
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <Button
                                variant="outline"
                                className="w-full justify-start text-red-600 hover:text-red-700"
                                onClick={() => {
                                    if (confirm('Apakah Anda yakin ingin menonaktifkan akun?')) {
                                        toast({
                                            title: 'Info',
                                            description: 'Fitur nonaktifkan akun sedang dalam pengembangan',
                                        });
                                    }
                                }}
                            >
                                Nonaktifkan Akun
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full justify-start text-red-600 hover:text-red-700"
                                onClick={() => {
                                    if (confirm('Apakah Anda yakin ingin menghapus akun? Tindakan ini tidak dapat dibatalkan.')) {
                                        toast({
                                            title: 'Info',
                                            description: 'Fitur hapus akun sedang dalam pengembangan',
                                        });
                                    }
                                }}
                            >
                                Hapus Akun
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}