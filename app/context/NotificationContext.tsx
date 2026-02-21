'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { get, post } from '@/lib/api';
import { usePathname } from 'next/navigation';

interface Notification {
    id: number;
    title: string;
    message: string;
    type: string;
    isRead: boolean;
    createdAt: string;
    actionUrl?: string;
    relatedConversationId?: number;
    relatedProjectId?: number;
    relatedProposalId?: number;
}

interface NotificationContextType {
    notifications: Notification[];
    unreadNotificationCount: number;
    unreadMessageCount: number;
    loading: boolean;
    refreshCounts: () => void;
    markAsRead: (id: number) => Promise<void>;
    markAllAsRead: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
    const { isAuthenticated, user } = useAuth();
    const pathname = usePathname();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
    const [unreadMessageCount, setUnreadMessageCount] = useState(0);
    const [loading, setLoading] = useState(false);

    const loadCounts = useCallback(async () => {
        if (!isAuthenticated) return;

        try {
            // Fetch notifications
            const notifRes = await get<{ content: Notification[] } | Notification[]>('/notifications');
            if (notifRes) {
                let notifArray: Notification[] = [];
                if (Array.isArray(notifRes)) {
                    notifArray = notifRes;
                } else if ((notifRes as any).content) {
                    notifArray = (notifRes as any).content;
                }
                setNotifications(notifArray.slice(0, 5));
                setUnreadNotificationCount(notifArray.filter((n: any) => !n.isRead).length);
            }
        } catch (e) {
            // Silently fail for notifications to avoid disrupting user experience
            // console.error('Could not load notifications', e);
        }

        try {
            // Fetch unread message count
            const msgRes = await get<{ count: number }>('/chat/unread-count');
            if (msgRes?.count !== undefined) {
                setUnreadMessageCount(msgRes.count);
            }
        } catch (e: any) {
            if (e?.status === 401 || e?.status === 403) {
                // specific logic for auth error if needed
            } else {
                console.error('Could not load message count', e);
            }
        }
    }, [isAuthenticated]);

    // ...


    // ...

    useEffect(() => {
        if (isAuthenticated && (user as any)?.accessToken) { // Access token check
            // Dynamically import to avoid SSR issues with SockJS
            import('@/lib/websocket').then(({ webSocketService }) => {
                webSocketService.connect((user as any).accessToken);

                // Subscribe to personal notifications
                webSocketService.subscribe(`/user/${user?.id}/queue/notifications`, (notification) => {
                    setNotifications(prev => [notification, ...prev]);
                    setUnreadNotificationCount(prev => prev + 1);
                    // Play sound?
                });

                // Subscribe to broadcast notifications
                webSocketService.subscribe('/topic/notifications', (notification) => {
                    setNotifications(prev => [notification, ...prev]);
                    setUnreadNotificationCount(prev => prev + 1);
                });
            });

            return () => {
                import('@/lib/websocket').then(({ webSocketService }) => {
                    webSocketService.disconnect();
                });
            }
        }
    }, [isAuthenticated, user]);

    // ... (rest of provider)

    const refreshCounts = () => {
        loadCounts();
    };

    const markAsRead = async (id: number) => {
        // Optimistic update
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
        setUnreadNotificationCount(prev => Math.max(0, prev - 1));

        // This is a placeholder, actual API call usually happens in the component or here.
        // For now we assume the component calls API and then refreshes.
    };

    const markAllAsRead = async () => {
        // Optimistic update
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        setUnreadNotificationCount(0);

        try {
            await post('/notifications/read-all');
        } catch (e) {
            console.error('Failed to mark all as read', e);
        }
    };

    const value = {
        notifications,
        unreadNotificationCount,
        unreadMessageCount,
        loading,
        refreshCounts,
        markAsRead,
        markAllAsRead,
    };

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    );
}

export function useNotifications() {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
}
