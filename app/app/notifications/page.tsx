'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { get, post } from '@/lib/api';
import { Card, LoadingSpinner, Badge, Button } from '@/components/common/UIComponents';

interface Notification {
    id: number;
    message: string;
    title?: string;
    type?: string;
    isRead: boolean;
    createdAt: string;
    actionUrl?: string;
    relatedProjectId?: number;
    relatedProposalId?: number;
    relatedConversationId?: number;
}

export default function NotificationsPage() {
    const { isAuthenticated, user } = useAuth();
    const router = useRouter();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login');
            return;
        }

        loadNotifications();
    }, [isAuthenticated, router]);

    const loadNotifications = async () => {
        try {
            // Try paginated endpoint first
            const res = await get<{ content: Notification[] } | Notification[]>('/notifications');
            if (res) {
                if (Array.isArray(res)) {
                    setNotifications(res);
                } else if (res.content) {
                    setNotifications(res.content);
                }
            }
        } catch {
            // Fallback to user notifications endpoint
            try {
                const res = await get<Notification[]>('/user/notifications');
                if (res && Array.isArray(res)) {
                    setNotifications(res);
                }
            } catch (e) {
                console.log('Could not load notifications');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleNotificationClick = async (notification: Notification) => {
        // Mark as read
        if (!notification.isRead) {
            try {
                await post(`/notifications/${notification.id}/read`, {});
                setNotifications(prev =>
                    prev.map(n => n.id === notification.id ? { ...n, isRead: true } : n)
                );
            } catch (e) {
                console.log('Could not mark as read');
            }
        }

        // Navigate based on notification type
        if (notification.actionUrl) {
            router.push(notification.actionUrl);
        } else if (notification.relatedConversationId) {
            router.push('/messages');
        } else if (notification.relatedProjectId) {
            router.push(`/projects/${notification.relatedProjectId}`);
        }
    };

    const markAllAsRead = async () => {
        try {
            await post('/notifications/read-all', {});
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        } catch (e) {
            console.log('Could not mark all as read');
        }
    };

    const getNotificationIcon = (type?: string) => {
        switch (type) {
            case 'PROPOSAL':
                return <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
            case 'PROPOSAL_ACCEPTED':
                return <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
            case 'PROJECT':
                return <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>;
            case 'MESSAGE':
                return <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>;
            case 'PAYMENT':
                return <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>;
            case 'SYSTEM':
                return <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
            case 'PROJECT_COMPLETED':
            case 'PROJECT_FINISHED':
                return <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>;
            case 'PROJECT_CANCELLED':
            case 'PROJECT_CANCELED':
                return <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>;
            case 'REVIEW':
                return <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>;
            default:
                return <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>;
        }
    };

    const getRelativeTime = (dateString?: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'همین الان';
        if (minutes < 60) return `${minutes} دقیقه پیش`;
        if (hours < 24) return `${hours} ساعت پیش`;
        if (days === 1) return 'دیروز';
        return `${days} روز پیش`;
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold text-gray-900">اعلان‌ها</h1>
                    {unreadCount > 0 && (
                        <Badge variant="danger">{unreadCount} جدید</Badge>
                    )}
                </div>
                {unreadCount > 0 && (
                    <Button variant="ghost" size="sm" onClick={markAllAsRead}>
                        علامت‌گذاری همه به عنوان خوانده شده
                    </Button>
                )}
            </div>

            {notifications.length === 0 ? (
                <Card className="p-8 text-center">
                    <div className="mb-4"><svg className="w-12 h-12 text-gray-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg></div>
                    <p className="text-gray-500">هیچ اعلانی وجود ندارد</p>
                    <p className="text-sm text-gray-400 mt-2">اعلان‌های شما در اینجا نمایش داده می‌شود</p>
                </Card>
            ) : (
                <div className="space-y-3">
                    {notifications.map((notification) => (
                        <Card
                            key={notification.id}
                            className={`p-4 cursor-pointer transition-all hover:shadow-md ${!notification.isRead
                                ? 'border-r-4 border-r-green-500 bg-green-50/50 hover:bg-green-50'
                                : 'hover:bg-gray-50'
                                }`}
                            onClick={() => handleNotificationClick(notification)}
                        >
                            <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center text-xl shrink-0">
                                    {getNotificationIcon(notification.type)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    {notification.title && (
                                        <h3 className="font-semibold text-gray-900 mb-1">{notification.title}</h3>
                                    )}
                                    <p className="text-gray-700 whitespace-pre-wrap">{notification.message}</p>
                                    <div className="flex items-center gap-2 mt-2">
                                        <p className="text-sm text-gray-400">{getRelativeTime(notification.createdAt)}</p>
                                        {notification.actionUrl && (
                                            <span className="text-sm text-green-600">← کلیک کنید</span>
                                        )}
                                    </div>
                                </div>
                                {!notification.isRead && (
                                    <span className="w-2.5 h-2.5 bg-green-500 rounded-full mt-2 shrink-0"></span>
                                )}
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
