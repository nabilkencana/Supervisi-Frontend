'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '../components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function HelpPage() {
    return (
        <div className="p-6">
            <div className="mb-6 flex items-center gap-4">
                <Link href="/dashboard">
                    <Button variant="outline" size="sm">
                        <ArrowLeft className="h-4 w-4 mr-1" />
                        Kembali
                    </Button>
                </Link>
                <h1 className="text-2xl font-semibold">Bantuan</h1>
            </div>

            <div className="space-y-4">
                <div className="rounded-lg border p-4">
                    <h2 className="font-medium text-lg">Cara Menggunakan Platform</h2>
                    <p className="text-sm text-muted-foreground mt-2">
                        1. Login dengan akun Anda.<br />
                        2. Gunakan sidebar untuk navigasi ke menu Supervisi, Guru, Penilaian, dll.<br />
                        3. Klik tombol “Tambah” untuk menambahkan data baru.<br />
                        4. Gunakan filter dan pencarian untuk menemukan data dengan cepat.
                    </p>
                </div>

                <div className="rounded-lg border p-4">
                    <h2 className="font-medium text-lg">Kontak Support</h2>
                    <p className="text-sm text-muted-foreground mt-2">
                        Jika ada masalah teknis, silakan hubungi:
                        <br />
                        Email: support@smktelkommalang.sch.id
                        <br />
                        Telepon: +62 341 123456
                    </p>
                </div>
            </div>
        </div>
    );
}
