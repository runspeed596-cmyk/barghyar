'use client';

import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import PageTransition from '@/components/PageTransition';
import { NotificationProvider } from '@/context/NotificationContext';
import { AuthProvider } from '@/context/AuthContext';

interface ClientLayoutProps {
    children: ReactNode;
}

export default function ClientLayout({ children }: ClientLayoutProps) {
    const pathname = usePathname();
    const isAdmin = pathname?.startsWith('/admin');

    if (isAdmin) {
        return (
            <NotificationProvider>
                <div dir="rtl" className="min-h-screen bg-gray-50">
                    {children}
                </div>
            </NotificationProvider>
        );
    }

    return (
        <NotificationProvider>
            <div className="min-h-screen flex flex-col" dir="rtl">
                <Header />
                <PageTransition>
                    <main className="flex-1 bg-gray-50">
                        {children}
                    </main>
                </PageTransition>
                <Footer />
            </div>
        </NotificationProvider>
    );
}
