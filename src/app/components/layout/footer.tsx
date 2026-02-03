'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '../../components/ui/button';
import {
    Facebook,
    Twitter,
    Instagram,
    Linkedin,
    Youtube,
    Mail,
    Phone,
    MapPin,
    Heart,
    Github,
    Globe,
    Shield,
    Award,
    Users,
    Bell,
    Home,
    Calendar
} from 'lucide-react';
import { Input } from '../ui/input';

const footerLinks = {
    Produk: [
        { label: 'Fitur', href: '/features' },
        { label: 'Harga', href: '/pricing' },
        { label: 'API', href: '/api' },
        { label: 'Status', href: '/status' },
    ],
    Perusahaan: [
        { label: 'Tentang Kami', href: '/about' },
        { label: 'Blog', href: '/blog' },
        { label: 'Karir', href: '/careers' },
        { label: 'Partner', href: '/partners' },
    ],
    Bantuan: [
        { label: 'Dokumentasi', href: '/docs' },
        { label: 'Panduan', href: '/guides' },
        { label: 'FAQ', href: '/faq' },
        { label: 'Kontak', href: '/contact' },
    ],
    Legal: [
        { label: 'Kebijakan Privasi', href: '/privacy' },
        { label: 'Syarat & Ketentuan', href: '/terms' },
        { label: 'Cookie Policy', href: '/cookies' },
        { label: 'GDPR', href: '/gdpr' },
    ],
};

const socialLinks = [
    { icon: Facebook, label: 'Facebook', href: 'https://facebook.com' },
    { icon: Twitter, label: 'Twitter', href: 'https://twitter.com' },
    { icon: Instagram, label: 'Instagram', href: 'https://instagram.com' },
    { icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com' },
    { icon: Youtube, label: 'YouTube', href: 'https://youtube.com' },
    { icon: Github, label: 'GitHub', href: 'https://github.com' },
];

const features = [
    { icon: Shield, title: 'Aman & Terpercaya', description: 'Data terlindungi dengan enkripsi' },
    { icon: Award, title: 'Berkualitas', description: 'Standar pendidikan terbaik' },
    { icon: Users, title: 'Kolaboratif', description: 'Mendorong kerja sama tim' },
    { icon: Globe, title: 'Terintegrasi', description: 'Sistem yang saling terhubung' },
];

export function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="border-t bg-background">
            {/* Features */}
            <div className="border-b">
                <div className="container px-4 py-8 md:py-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {features.map((feature, index) => (
                            <div key={index} className="flex flex-col items-center text-center">
                                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                                    <feature.icon className="h-6 w-6 text-primary" />
                                </div>
                                <h3 className="font-semibold mb-2">{feature.title}</h3>
                                <p className="text-sm text-muted-foreground">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Footer */}
            <div className="container px-4 py-8 md:py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
                    {/* Brand */}
                    <div className="lg:col-span-2">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="h-8 w-8 bg-primary rounded-md flex items-center justify-center">
                                <Award className="h-5 w-5 text-white" />
                            </div>
                            <span className="text-xl font-bold">Supervisi Moklet</span>
                        </div>
                        <p className="text-muted-foreground mb-6 max-w-md">
                            Platform manajemen supervisi guru terintegrasi untuk meningkatkan
                            kualitas pengajaran dan pengembangan profesional.
                        </p>

                        {/* Contact Info */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm">Jl. Telkom No.1, Malang, Jawa Timur</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Phone className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm">(0341) 1234-5678</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Mail className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm">info@supervisimoklet.id</span>
                            </div>
                        </div>
                    </div>

                    {/* Links */}
                    {Object.entries(footerLinks).map(([category, links]) => (
                        <div key={category}>
                            <h3 className="font-semibold mb-4">{category}</h3>
                            <ul className="space-y-2">
                                {links.map((link) => (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Social & Newsletter */}
                <div className="mt-8 pt-8 border-t flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h4 className="font-semibold mb-3">Tetap Terhubung</h4>
                        <div className="flex items-center gap-3">
                            {socialLinks.map((social) => {
                                const Icon = social.icon;
                                return (
                                    <Button
                                        key={social.label}
                                        variant="ghost"
                                        size="icon"
                                        asChild
                                        className="h-9 w-9"
                                    >
                                        <Link href={social.href} target="_blank" rel="noopener noreferrer">
                                            <Icon className="h-4 w-4" />
                                            <span className="sr-only">{social.label}</span>
                                        </Link>
                                    </Button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="md:w-96">
                        <h4 className="font-semibold mb-3">Berlangganan Newsletter</h4>
                        <div className="flex gap-2">
                            <Input
                                type="email"
                                placeholder="Email Anda"
                                className="flex-1"
                            />
                            <Button>Berlangganan</Button>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                            Dapatkan pembaruan dan tips terbaru seputar supervisi guru.
                        </p>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-8 pt-8 border-t flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="text-sm text-muted-foreground">
                        © {currentYear} Supervisi Moklet. Hak cipta dilindungi undang-undang.
                    </div>

                    <div className="flex items-center gap-6 text-sm">
                        <Link href="/sitemap" className="text-muted-foreground hover:text-foreground">
                            Peta Situs
                        </Link>
                        <Link href="/accessibility" className="text-muted-foreground hover:text-foreground">
                            Aksesibilitas
                        </Link>
                        <div className="flex items-center gap-1 text-muted-foreground">
                            Dibuat dengan <Heart className="h-4 w-4 mx-1 fill-red-500 text-red-500" /> di Malang
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="mt-6 pt-6 border-t">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-primary">500+</div>
                            <div className="text-sm text-muted-foreground">Guru Aktif</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-primary">10K+</div>
                            <div className="text-sm text-muted-foreground">Supervisi</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-primary">95%</div>
                            <div className="text-sm text-muted-foreground">Kepuasan</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-primary">24/7</div>
                            <div className="text-sm text-muted-foreground">Dukungan</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Quick Actions */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 border-t bg-background p-2">
                <div className="grid grid-cols-4 gap-1">
                    <Button variant="ghost" size="sm" className="flex-col h-auto py-2">
                        <Home className="h-4 w-4 mb-1" />
                        <span className="text-xs">Home</span>
                    </Button>
                    <Button variant="ghost" size="sm" className="flex-col h-auto py-2">
                        <Calendar className="h-4 w-4 mb-1" />
                        <span className="text-xs">Jadwal</span>
                    </Button>
                    <Button variant="ghost" size="sm" className="flex-col h-auto py-2">
                        <Bell className="h-4 w-4 mb-1" />
                        <span className="text-xs">Notif</span>
                    </Button>
                    <Button variant="ghost" size="sm" className="flex-col h-auto py-2">
                        <Users className="h-4 w-4 mb-1" />
                        <span className="text-xs">Profil</span>
                    </Button>
                </div>
            </div>
        </footer>
    );
}