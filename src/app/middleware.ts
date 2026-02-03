import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const publicRoutes = ['/login', '/register'];
const protectedRoutes = ['/dashboard', '/teachers', '/supervisors', '/supervisions', '/assessments', '/schedules', '/reports', '/profile'];

export function middleware(request: NextRequest) {
    const token = request.cookies.get('token')?.value ||
        request.headers.get('authorization')?.replace('Bearer ', '');

    const { pathname } = request.nextUrl;

    // Cek jika route adalah public route
    if (publicRoutes.some(route => pathname.startsWith(route))) {
        if (token) {
            // Jika sudah login, redirect ke dashboard
            return NextResponse.redirect(new URL('/dashboard', request.url));
        }
        return NextResponse.next();
    }

    // Cek jika route adalah protected route
    if (protectedRoutes.some(route => pathname.startsWith(route))) {
        if (!token) {
            // Jika belum login, redirect ke login
            const loginUrl = new URL('/login', request.url);
            loginUrl.searchParams.set('from', pathname);
            return NextResponse.redirect(loginUrl);
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};