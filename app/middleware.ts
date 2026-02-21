import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Protected routes that require authentication
const protectedPaths = [
    '/dashboard',
    '/projects/new',
    '/transactions',
];

// Routes that need dynamic checking (e.g., /projects/[id]/payment)
const protectedPatterns = [
    /^\/projects\/[^/]+\/payment$/,
    /^\/projects\/[^/]+\/installments$/,
];

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Check if the path is protected
    const isProtected =
        protectedPaths.some(path => pathname.startsWith(path)) ||
        protectedPatterns.some(pattern => pattern.test(pathname));

    if (!isProtected) {
        return NextResponse.next();
    }

    // Check for auth token in cookies or headers
    // Note: In Next.js, we typically use cookies for SSR authentication
    // For client-side localStorage auth, we'll do the check in the component
    const token = request.cookies.get('token')?.value;

    if (!token) {
        // For localStorage-based auth, we'll let the client handle this
        // The component will redirect if not authenticated
        return NextResponse.next();
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/dashboard/:path*',
        '/projects/new',
        '/projects/:id/payment',
        '/projects/:id/installments',
        '/transactions',
    ],
};
