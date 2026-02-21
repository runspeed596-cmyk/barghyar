'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function AdminRootPage() {
    const router = useRouter();
    const { isAdmin, loading } = useAuth();

    useEffect(() => {
        if (!loading) {
            if (isAdmin) {
                router.replace('/admin/dashboard');
            } else {
                router.replace('/admin/login');
            }
        }
    }, [isAdmin, loading, router]);

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-50">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
    );
}
