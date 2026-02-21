'use client';

import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import AdminGuard from '@/components/admin/AdminGuard';

export default function AdminDashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AdminGuard>
            <div className="min-h-screen bg-slate-50 flex">
                <AdminSidebar />
                <div className="flex-1 mr-64 flex flex-col min-w-0">
                    <AdminHeader />
                    <main className="flex-1 p-8 overflow-y-auto h-[calc(100vh-4rem)]">
                        {children}
                    </main>
                </div>
            </div>
        </AdminGuard>
    );
}
