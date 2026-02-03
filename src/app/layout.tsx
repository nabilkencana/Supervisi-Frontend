import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './styles/globals.css';
import { AuthProvider } from './components/providers/auth-provider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'Supervisi Moklet - Sistem Manajemen Supervisi Guru',
    template: '%s | Supervisi Moklet',
  },
  description: 'Platform manajemen supervisi guru terintegrasi untuk meningkatkan kualitas pengajaran di SMK Telkom Malang.',
  keywords: ['supervisi', 'guru', 'pendidikan', 'manajemen', 'penilaian', 'laporan'],
  authors: [{ name: 'SMK Telkom Malang' }],
  creator: 'SMK Telkom Malang',
  publisher: 'SMK Telkom Malang',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('http://localhost:3000'),
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: 'https://supervisimoklet.id',
    title: 'Supervisi Moklet',
    description: 'Platform manajemen supervisi guru terintegrasi',
    siteName: 'Supervisi Moklet',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Supervisi Moklet',
    description: 'Platform manajemen supervisi guru terintegrasi',
    creator: '@smktelkommalang',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
  },
  verification: {
    google: 'google-site-verification-code',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon-16x16.png"
        />
        <meta name="theme-color" content="#ffffff" />
      </head>
      <body className={inter.className}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}