'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Supervisor, User } from '../../lib/types';
import { supervisorsApi } from '../../lib/api/supervisors-api';
import { usersApi } from '../../lib/api/users-api';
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
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '../../components/ui/command';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '../../components/ui/popover';
import { Badge } from '../../components/ui/badge';
import { Separator } from '../../components/ui/separator';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { ScrollArea } from '../../components/ui/scroll-area';
import { cn } from '../../lib/utils/helpers';
import { useToast } from '../../lib/hooks/use-toast';
import {
    Check,
    ChevronsUpDown,
    Search,
    User as UserIcon,
    Mail,
    Phone,
    Shield,
    AlertCircle,
    Loader2
} from 'lucide-react';

// Schema validation
const supervisorSchema = z.object({
    userId: z.string().min(1, 'User ID diperlukan'),
    nip: z.string()
        .min(18, 'NIP harus 18 digit')
        .max(18, 'NIP harus 18 digit')
        .regex(/^\d{18}$/, 'NIP harus berupa angka 18 digit'),
    specialization: z.string().min(1, 'Spesialisasi diperlukan'),
    email: z.string().email('Email tidak valid').optional().or(z.literal('')),
    phone: z.string()
        .regex(/^(\+62|62|0)8[1-9][0-9]{6,9}$/, 'Nomor telepon tidak valid')
        .optional()
        .or(z.literal('')),
    notes: z.string().optional(),
});

type SupervisorFormData = z.infer<typeof supervisorSchema>;

interface SupervisorFormProps {
    supervisor?: Supervisor | null;
    onSuccess: () => void;
    onCancel: () => void;
}

export function SupervisorForm({ supervisor, onSuccess, onCancel }: SupervisorFormProps) {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [searchingUsers, setSearchingUsers] = useState(false);
    const [users, setUsers] = useState<User[]>([]);
    const [searchUser, setSearchUser] = useState('');
    const [openUserDropdown, setOpenUserDropdown] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [formMode] = useState<'create' | 'edit'>(supervisor ? 'edit' : 'create');

    // Specialization options
    const specializations = [
        'Matematika',
        'Fisika',
        'Kimia',
        'Biologi',
        'Bahasa Indonesia',
        'Bahasa Inggris',
        'Sejarah',
        'Geografi',
        'Ekonomi',
        'Sosiologi',
        'Seni Budaya',
        'Pendidikan Jasmani',
        'Teknologi Informasi',
        'Kewirausahaan',
        'Bimbingan Konseling',
        'Multidisiplin',
    ];

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
        reset,
        trigger,
    } = useForm<SupervisorFormData>({
        resolver: zodResolver(supervisorSchema),
        defaultValues: {
            userId: '',
            nip: '',
            specialization: '',
            email: '',
            phone: '',
            notes: '',
        },
    });

    // Initialize form with supervisor data if editing
    useEffect(() => {
        if (supervisor) {
            reset({
                userId: supervisor.userId,
                nip: supervisor.nip,
                specialization: supervisor.specialization || '',
                email: supervisor.user?.email || '',
                phone: supervisor.user?.phone || '',
                notes: '',
            });
            if (supervisor.user) {
                setSelectedUser(supervisor.user);
            }
        }
    }, [supervisor, reset]);

    // Fetch users when searching
    useEffect(() => {
        const fetchUsers = async () => {
            if (searchUser.length < 2) return;

            try {
                setSearchingUsers(true);
                const response = await usersApi.search(searchUser, 'SUPERVISOR');
                setUsers(response);
            } catch (error) {
                console.error('Error fetching users:', error);
                toast({
                    title: 'Error',
                    description: 'Gagal memuat data user',
                    variant: 'destructive',
                });
            } finally {
                setSearchingUsers(false);
            }
        };

        const debounceTimer = setTimeout(() => {
            if (searchUser) fetchUsers();
        }, 500);

        return () => clearTimeout(debounceTimer);
    }, [searchUser, toast]);

    // Handle user selection
    const handleUserSelect = (user: User) => {
        setSelectedUser(user);
        setValue('userId', user.id);
        setValue('email', user.email);
        setValue('phone', user.phone || '');
        setOpenUserDropdown(false);
        setSearchUser('');

        // Trigger validation for userId field
        trigger('userId');
    };

    // Format NIP
    const formatNIP = (value: string) => {
        // Remove non-numeric characters
        const numericValue = value.replace(/\D/g, '');

        // Format as groups: XXXX.XXXX.XXXX.XXXX.XXXX
        const parts = [];
        for (let i = 0; i < numericValue.length; i += 4) {
            parts.push(numericValue.slice(i, i + 4));
        }

        return parts.join('.');
    };

    const handleNIPChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value.replace(/\D/g, '');

        // Limit to 18 digits
        if (value.length > 18) {
            value = value.slice(0, 18);
        }

        // Format with dots
        const formattedValue = formatNIP(value);
        setValue('nip', formattedValue);
    };

    // Handle phone number format
    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value.replace(/\D/g, '');

        // Add +62 prefix if starts with 08
        if (value.startsWith('0')) {
            value = '62' + value.slice(1);
        }

        // Limit to 15 digits
        if (value.length > 15) {
            value = value.slice(0, 15);
        }

        setValue('phone', value);
    };

    // Format phone for display
    const formatPhoneDisplay = (phone: string) => {
        if (!phone) return '';

        if (phone.startsWith('62')) {
            return '+62 ' + phone.slice(2).replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3');
        }

        return phone;
    };

    // Handle form submission
    const onSubmit = async (data: SupervisorFormData) => {
        try {
            setLoading(true);

            // Clean up NIP format
            const cleanNIP = data.nip.replace(/\./g, '');

            const supervisorData = {
                userId: data.userId,
                nip: cleanNIP,
                specialization: data.specialization,
            };

            if (supervisor) {
                // Update existing supervisor
                await supervisorsApi.update(supervisor.id, supervisorData);

                toast({
                    title: 'Berhasil',
                    description: 'Data supervisor berhasil diperbarui',
                });
            } else {
                // Create new supervisor
                await supervisorsApi.create(supervisorData);

                toast({
                    title: 'Berhasil',
                    description: 'Supervisor baru berhasil ditambahkan',
                });
            }

            onSuccess();
        } catch (error: any) {
            console.error('Error submitting form:', error);

            let errorMessage = 'Terjadi kesalahan saat menyimpan data';

            if (error?.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error.message) {
                errorMessage = error.message;
            }

            toast({
                title: 'Error',
                description: errorMessage,
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
                <div>
                    <h3 className="text-lg font-medium mb-3">Informasi Supervisor</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                        Lengkapi data supervisor dengan informasi yang valid
                    </p>
                </div>

                {/* NIP Field */}
                <div className="space-y-2">
                    <Label htmlFor="nip" className="flex items-center gap-2">
                        NIP <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                        <Input
                            id="nip"
                            value={watch('nip')}
                            onChange={handleNIPChange}
                            placeholder="XXXX.XXXX.XXXX.XXXX.XXXX"
                            className={cn(
                                "pl-10",
                                errors.nip && "border-red-500 focus-visible:ring-red-500"
                            )}
                            disabled={loading || formMode === 'edit'}
                        />
                        <Shield className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    </div>
                    {errors.nip ? (
                        <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {errors.nip.message}
                        </p>
                    ) : (
                        <p className="text-xs text-muted-foreground">
                            Masukkan 18 digit NIP dengan format yang benar
                        </p>
                    )}
                </div>

                {/* Specialization Field */}
                <div className="space-y-2">
                    <Label htmlFor="specialization" className="flex items-center gap-2">
                        Spesialisasi <span className="text-red-500">*</span>
                    </Label>
                    <Select
                        value={watch('specialization')}
                        onValueChange={(value) => setValue('specialization', value)}
                        disabled={loading}
                    >
                        <SelectTrigger className={cn(
                            errors.specialization && "border-red-500 focus-visible:ring-red-500"
                        )}>
                            <SelectValue placeholder="Pilih spesialisasi" />
                        </SelectTrigger>
                        <SelectContent>
                            <ScrollArea className="h-60">
                                {specializations.map((spec) => (
                                    <SelectItem key={spec} value={spec}>
                                        {spec}
                                    </SelectItem>
                                ))}
                            </ScrollArea>
                        </SelectContent>
                    </Select>
                    {errors.specialization && (
                        <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {errors.specialization.message}
                        </p>
                    )}
                </div>

                {/* User Selection Field - Only for create mode */}
                {formMode === 'create' && (
                    <div className="space-y-2">
                        <Label htmlFor="user-search" className="flex items-center gap-2">
                            Pilih User <span className="text-red-500">*</span>
                        </Label>
                        <Popover open={openUserDropdown} onOpenChange={setOpenUserDropdown}>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={openUserDropdown}
                                    className="w-full justify-between h-auto py-3"
                                    disabled={loading}
                                >
                                    {selectedUser ? (
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                                <UserIcon className="h-4 w-4 text-primary" />
                                            </div>
                                            <div className="text-left">
                                                <p className="font-medium">{selectedUser.name}</p>
                                                <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <span className="text-muted-foreground">Pilih user yang akan menjadi supervisor...</span>
                                    )}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-full p-0" align="start">
                                <Command>
                                    <div className="flex items-center border-b px-3">
                                        <Search className="mr-2 h-4 w-4 shrink-0" />
                                        <CommandInput
                                            placeholder="Cari user..."
                                            value={searchUser}
                                            onValueChange={setSearchUser}
                                        />
                                    </div>
                                    <CommandList>
                                        {searchingUsers ? (
                                            <div className="flex items-center justify-center py-6">
                                                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                            </div>
                                        ) : (
                                            <>
                                                <CommandEmpty>
                                                    {searchUser ? 'User tidak ditemukan' : 'Mulai ketik untuk mencari user'}
                                                </CommandEmpty>
                                                <CommandGroup>
                                                    <ScrollArea className="h-60">
                                                        {users.map((user) => (
                                                            <CommandItem
                                                                key={user.id}
                                                                value={user.email}
                                                                onSelect={() => handleUserSelect(user)}
                                                                className="cursor-pointer"
                                                            >
                                                                <div className="flex items-center gap-3">
                                                                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                                                        <span className="text-xs font-medium">
                                                                            {user.name.charAt(0)}
                                                                        </span>
                                                                    </div>
                                                                    <div className="flex-1">
                                                                        <p className="font-medium">{user.name}</p>
                                                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                                            <span>{user.email}</span>
                                                                            <Separator orientation="vertical" className="h-3" />
                                                                            <Badge variant="outline" className="capitalize">
                                                                                {user.role.toLowerCase()}
                                                                            </Badge>
                                                                        </div>
                                                                    </div>
                                                                    <Check
                                                                        className={cn(
                                                                            "h-4 w-4",
                                                                            selectedUser?.id === user.id ? "opacity-100" : "opacity-0"
                                                                        )}
                                                                    />
                                                                </div>
                                                            </CommandItem>
                                                        ))}
                                                    </ScrollArea>
                                                </CommandGroup>
                                            </>
                                        )}
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                        {errors.userId && (
                            <p className="text-sm text-red-500 flex items-center gap-1">
                                <AlertCircle className="h-3 w-3" />
                                {errors.userId.message}
                            </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                            User harus memiliki role SUPERVISOR dan belum memiliki profil supervisor
                        </p>
                    </div>
                )}

                {/* Contact Information - Readonly if user is selected */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <div className="relative">
                            <Input
                                id="email"
                                {...register('email')}
                                placeholder="email../..example.com"
                                className="pl-10"
                                disabled={true} // Always disabled, populated from user selection
                                readOnly
                            />
                            <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        </div>
                        {errors.email && (
                            <p className="text-sm text-red-500">{errors.email.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="phone">Nomor Telepon</Label>
                        <div className="relative">
                            <Input
                                id="phone"
                                value={formatPhoneDisplay(watch('phone') || '')}
                                onChange={handlePhoneChange}
                                placeholder="+62 812-3456-7890"
                                className="pl-10"
                                disabled={loading || formMode === 'edit'}
                            />
                            <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        </div>
                        {errors.phone && (
                            <p className="text-sm text-red-500">{errors.phone.message}</p>
                        )}
                    </div>
                </div>

                {/* Additional Notes */}
                <div className="space-y-2">
                    <Label htmlFor="notes">Catatan Tambahan</Label>
                    <Textarea
                        id="notes"
                        {...register('notes')}
                        placeholder="Tambahkan catatan atau informasi khusus tentang supervisor ini..."
                        className="min-h-[100px] resize-none"
                        disabled={loading}
                    />
                    <p className="text-xs text-muted-foreground">
                        Catatan ini hanya untuk informasi internal
                    </p>
                </div>

                {/* Selected User Information */}
                {selectedUser && (
                    <Alert className="bg-blue-50 border-blue-200">
                        <AlertDescription>
                            <div className="space-y-2">
                                <h4 className="font-medium text-blue-800">Informasi User Terpilih:</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                    <div>
                                        <span className="text-blue-600">Nama:</span>
                                        <p className="font-medium">{selectedUser.name}</p>
                                    </div>
                                    <div>
                                        <span className="text-blue-600">Email:</span>
                                        <p className="font-medium">{selectedUser.email}</p>
                                    </div>
                                    <div>
                                        <span className="text-blue-600">Role:</span>
                                        <Badge className="mt-1 capitalize">{selectedUser.role.toLowerCase()}</Badge>
                                    </div>
                                    <div>
                                        <span className="text-blue-600">Status:</span>
                                        <Badge
                                            variant={selectedUser.isActive ? "default" : "secondary"}
                                            className="mt-1"
                                        >
                                            {selectedUser.isActive ? 'Aktif' : 'Nonaktif'}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        </AlertDescription>
                    </Alert>
                )}

                {/* Form Validation Summary */}
                {Object.keys(errors).length > 0 && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                            Mohon periksa kembali form. Terdapat {Object.keys(errors).length} kesalahan yang perlu diperbaiki.
                        </AlertDescription>
                    </Alert>
                )}
            </div>

            {/* Form Actions */}
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-3 pt-4 border-t">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    disabled={loading}
                    className="mt-2 sm:mt-0"
                >
                    Batal
                </Button>
                <Button
                    type="submit"
                    loading={loading}
                    disabled={loading || (formMode === 'create' && !selectedUser)}
                    className="bg-primary hover:bg-primary/90"
                >
                    {loading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Menyimpan...
                        </>
                    ) : (
                        supervisor ? 'Perbarui Supervisor' : 'Tambah Supervisor'
                    )}
                </Button>
            </div>
        </form>
    );
}