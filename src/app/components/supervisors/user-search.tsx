'use client';

import React, { useState, useEffect } from 'react';
import { User } from '../../lib/types';
import { usersApi } from '../../lib/api/users-api';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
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
import { ScrollArea } from '../../components/ui/scroll-area';
import { cn } from '../../lib/utils/helpers';
import {
    Check,
    ChevronsUpDown,
    Search,
    User as UserIcon,
    Mail,
    Shield,
    Loader2
} from 'lucide-react';

interface UserSearchProps {
    value: string;
    onSelect: (user: User) => void;
    role?: 'SUPERVISOR' | 'TEACHER' | 'ADMIN';
    disabled?: boolean;
    placeholder?: string;
    label?: string;
}

export function UserSearch({
    value,
    onSelect,
    role,
    disabled = false,
    placeholder = "Cari user...",
    label = "Pilih User",
}: UserSearchProps) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    useEffect(() => {
        if (value && users.length > 0) {
            const user = users.find(u => u.id === value);
            if (user) {
                setSelectedUser(user);
            }
        }
    }, [value, users]);

    useEffect(() => {
        const fetchUsers = async () => {
            if (search.length < 2) return;

            try {
                setLoading(true);
                const response = await usersApi.search(search, role);
                setUsers(response);
            } catch (error) {
                console.error('Error fetching users:', error);
            } finally {
                setLoading(false);
            }
        };

        const debounceTimer = setTimeout(() => {
            if (search) fetchUsers();
        }, 300);

        return () => clearTimeout(debounceTimer);
    }, [search, role]);

    const handleSelect = (user: User) => {
        setSelectedUser(user);
        onSelect(user);
        setOpen(false);
        setSearch('');
    };

    return (
        <div className="space-y-2">
            <Label>{label}</Label>
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className="w-full justify-between h-auto py-3"
                        disabled={disabled}
                    >
                        {selectedUser ? (
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                    <UserIcon className="h-4 w-4 text-primary" />
                                </div>
                                <div className="text-left">
                                    <p className="font-medium">{selectedUser.name}</p>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Mail className="h-3 w-3" />
                                        <span>{selectedUser.email}</span>
                                        <Separator orientation="vertical" className="h-3" />
                                        <Badge variant="outline" className="capitalize text-xs">
                                            {selectedUser.role.toLowerCase()}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <span className="text-muted-foreground">{placeholder}</span>
                        )}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                    <Command>
                        <div className="flex items-center border-b px-3">
                            <Search className="mr-2 h-4 w-4 shrink-0" />
                            <CommandInput
                                placeholder="Cari berdasarkan nama atau email..."
                                value={search}
                                onValueChange={setSearch}
                            />
                        </div>
                        <CommandList>
                            {loading ? (
                                <div className="flex items-center justify-center py-6">
                                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                </div>
                            ) : (
                                <>
                                    <CommandEmpty>
                                        {search ? 'User tidak ditemukan' : 'Mulai ketik untuk mencari user'}
                                    </CommandEmpty>
                                    <CommandGroup>
                                        <ScrollArea className="h-60">
                                            {users.map((user) => (
                                                <CommandItem
                                                    key={user.id}
                                                    value={`${user.name} ${user.email}`}
                                                    onSelect={() => handleSelect(user)}
                                                    className="cursor-pointer py-3"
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
                                                                <Mail className="h-3 w-3" />
                                                                <span>{user.email}</span>
                                                                <Separator orientation="vertical" className="h-3" />
                                                                <Badge
                                                                    variant={user.isActive ? "default" : "secondary"}
                                                                    className="capitalize"
                                                                >
                                                                    {user.isActive ? 'Aktif' : 'Nonaktif'}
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

            {selectedUser && (
                <div className="rounded-lg border p-3 bg-muted/30 space-y-2">
                    <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm">User Terpilih</h4>
                        <Badge variant="outline" className="capitalize">
                            {selectedUser.role.toLowerCase()}
                        </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                            <span className="text-muted-foreground">Email:</span>
                            <p className="truncate">{selectedUser.email}</p>
                        </div>
                        <div>
                            <span className="text-muted-foreground">Telepon:</span>
                            <p>{selectedUser.phone || '-'}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}