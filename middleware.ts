import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';

export async function middleware(req: NextRequest) {
    const res = NextResponse.next();
    const supabase = createMiddlewareClient({ req, res });

    const {
        data: { session },
    } = await supabase.auth.getSession();

    // Protected routes
    if (req.nextUrl.pathname.startsWith('/dashboard') ||
        req.nextUrl.pathname.startsWith('/invoices') ||
        req.nextUrl.pathname.startsWith('/clients')) {
        if (!session) {
            return NextResponse.redirect(new URL('/login', req.url));
        }
    }

    // Redirect logged-in users away from auth pages
    if (req.nextUrl.pathname.startsWith('/login') && session) {
        return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    return res;
}

export const config = {
    matcher: ['/dashboard/:path*', '/invoices/:path*', '/clients/:path*', '/login'],
};
