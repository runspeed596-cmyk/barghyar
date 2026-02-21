'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { get, del } from '@/lib/api';
import { Trash, Bell } from 'lucide-react';
import { Card, LoadingSpinner, Button } from '@/components/common/UIComponents';

interface Notification {
    id: number;
    title: string;
    message: string;
    createdAt: string;
    isRead: boolean;
    user?: {
        id: number;
        fullName: string;
        username: string;
    };
}

interface PageResponse<T> {
    content: T[];
    totalPages: number;
    totalElements: number;
    number: number;
}

interface ServiceResponse<T> {
    data: T[];
}

export default function AdminNotificationsPage() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const fetchNotifications = async (pageIndex: number) => {
        // ... (existing code)
        setLoading(true);
        try {
            const res = await get<ServiceResponse<PageResponse<Notification>>>(`/admin/notifications?pageIndex=${pageIndex}&pageSize=20`);
            if (res.data && res.data.length > 0) {
                const pageData = res.data[0];
                setNotifications(pageData.content);
                setTotalPages(pageData.totalPages);
                setPage(pageData.number);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications(0);
    }, []);

    const handleDelete = async (id: number) => {
        if (!confirm('آیا از حذف این اعلان اطمینان دارید؟')) return;
        try {
            await del(`/admin/notifications/${id}`);
            fetchNotifications(page);
        } catch {
            alert('خطا در حذف اعلان');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">تاریخچه اعلان‌ها</h1>
                    <p className="text-gray-500 mt-1">لیست اعلان‌های ارسال شده به کاربران</p>
                </div>
                <Link
                    href="/admin/notifications/send"
                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-2 font-medium"
                >
                    <Bell className="w-4 h-4" />
                    ارسال اعلان جدید
                </Link>
            </div>

            <Card className="p-0 overflow-hidden">

                <div className="overflow-x-auto">
                    <table className="w-full text-right">
                        <thead className="bg-gray-50 text-gray-600 text-sm">
                            <tr>
                                <th className="px-6 py-4">گیرنده</th>
                                <th className="px-6 py-4">عنوان</th>
                                <th className="px-6 py-4">پیام</th>
                                <th className="px-6 py-4">تاریخ ارسال</th>
                                <th className="px-6 py-4">عملیات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="py-12 text-center">
                                        <div className="flex justify-center"><LoadingSpinner /></div>
                                    </td>
                                </tr>
                            ) : notifications.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-12 text-center text-gray-500">
                                        هیچ اعلانی یافت نشد
                                    </td>
                                </tr>
                            ) : (
                                notifications.map(notif => (
                                    <tr key={notif.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            {notif.user ? (
                                                <div className="flex flex-col">
                                                    <span className="font-medium text-gray-800">{notif.user.fullName}</span>
                                                    <span className="text-xs text-gray-400">{notif.user.username}</span>
                                                </div>
                                            ) : (
                                                <span className="text-blue-600 font-medium bg-blue-50 px-2 py-1 rounded-full text-xs w-fit">همه کاربران (Broadcast)</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-800">{notif.title}</td>
                                        <td className="px-6 py-4 text-gray-600 text-sm max-w-md truncate">{notif.message}</td>
                                        <td className="px-6 py-4 text-gray-500 text-sm dir-ltr text-right">
                                            {new Date(notif.createdAt).toLocaleDateString('fa-IR')}
                                            <span className="mx-1 text-gray-300">|</span>
                                            {new Date(notif.createdAt).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleDelete(notif.id)}
                                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                title="حذف"
                                            >
                                                <Trash className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="border-t border-gray-100 px-6 py-4 flex justify-between items-center">
                        <Button
                            variant="secondary"
                            disabled={page === 0}
                            onClick={() => fetchNotifications(page - 1)}
                        >
                            قبلی
                        </Button>
                        <span className="text-sm text-gray-600">صفحه {page + 1} از {totalPages}</span>
                        <Button
                            variant="secondary"
                            disabled={page === totalPages - 1}
                            onClick={() => fetchNotifications(page + 1)}
                        >
                            بعدی
                        </Button>
                    </div>
                )}
            </Card>
        </div>
    );
}
