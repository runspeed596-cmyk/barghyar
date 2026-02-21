'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { get, post } from '@/lib/api';
import { Card, Badge, Button, LoadingSpinner } from '@/components/common/UIComponents';

interface ProjectData {
    id: string;
    title: string;
    status: string;
    percentComplete?: number;
    proposalCount?: number;
    clientName?: string;
    budgetMin?: number;
    budgetMax?: number;
}

interface StatsData {
    active?: number;
    open?: number;
    completed?: number;
    total?: number;
    opportunities?: number;
    contractorsCount?: number;
    clientsCount?: number;
    projectsCount?: number;
}

interface PaginatedResponse {
    content: ProjectData[];
    totalElements: number;
}

interface ServiceResponse<T> {
    data: T[];
    status: string;
}

// SVG Icon Components for green/white theme
const IconActive = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
);
const IconPending = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
);
const IconComplete = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
);
const IconFolder = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
);
const IconWrench = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
);
const IconOpportunity = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
);
const IconWorker = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" /></svg>
);
const IconClient = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
);
const IconUsers = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
);

export default function DashboardPage() {
    const { user, isClient, isContractor, isAdmin, logout, isAuthenticated } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login');
        }
    }, [isAuthenticated, router]);

    if (!isAuthenticated || !user) {
        return (
            <div className="flex items-center justify-center py-20">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (isAdmin) return <AdminDashboard user={user} logout={logout} />;
    if (isContractor) return <ContractorDashboard user={user} logout={logout} />;
    return <ClientDashboard user={user} logout={logout} />;
}

interface DashboardProps {
    user: { id: string; fullName?: string; username?: string };
    logout: () => void;
}

function ClientDashboard({ user }: DashboardProps) {
    const [stats, setStats] = useState<StatsData | null>(null);
    const [myProjects, setMyProjects] = useState<ProjectData[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const loadData = async () => {
            try {
                if (user?.id) {
                    const projectsRes = await get<ServiceResponse<PaginatedResponse>>(`/projects/my?clientId=${user.id}&size=5`);
                    if (projectsRes?.data && projectsRes.data[0]?.content) {
                        setMyProjects(projectsRes.data[0].content);
                    }
                    const statsRes = await get<StatsData>(`/stats/user?userId=${user.id}&role=CLIENT`);
                    if (statsRes) {
                        setStats(statsRes);
                    }
                }
            } catch (error) {
                console.error('Failed to load dashboard:', error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [user?.id]);

    const statCards = [
        { label: 'پروژه‌های فعال', value: stats?.active || 0, icon: <IconActive /> },
        { label: 'در انتظار پیشنهاد', value: stats?.open || 0, icon: <IconPending /> },
        { label: 'تکمیل شده', value: stats?.completed || 0, icon: <IconComplete /> },
        { label: 'کل پروژه‌ها', value: stats?.total || 0, icon: <IconFolder /> },
    ];

    const handleSwitchRole = async () => {
        try {
            setLoading(true);
            const response = await post<{ data: any[] }>('/user/switch-role');
            if (response && response.data && response.data.length > 0) {
                const newUser = response.data[0];
                const token = newUser.token;
                localStorage.setItem('user', JSON.stringify(newUser));
                if (token) localStorage.setItem('token', token);
                window.location.reload();
            }
        } catch (err) {
            console.error('Switch role failed', err);
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-2xl font-bold text-gray-900">داشبورد کارفرما</h1>
                <Button variant="secondary" onClick={handleSwitchRole} loading={loading}>
                    <span className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                        تغییر به حساب پیمانکار
                    </span>
                </Button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
            ) : (
                <>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        {statCards.map((stat, i) => <StatCard key={i} {...stat} />)}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <Card className="p-6 border-2 border-green-500 rounded-xl">
                            <h3 className="text-lg font-semibold mb-4">اقدامات سریع</h3>
                            <div className="space-y-3">
                                <Button fullWidth variant="primary" onClick={() => router.push('/projects/new')}>
                                    <span className="flex items-center gap-2 justify-center"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg> ثبت پروژه جدید</span>
                                </Button>
                                <Button fullWidth variant="secondary" onClick={() => router.push('/messages')}>
                                    <span className="flex items-center gap-2 justify-center"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg> پیام‌ها</span>
                                </Button>
                                <Button fullWidth variant="secondary" onClick={() => router.push('/notifications')}>
                                    <span className="flex items-center gap-2 justify-center"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg> اعلان‌ها</span>
                                </Button>
                                <Button fullWidth variant="ghost" onClick={() => router.push('/projects')}>
                                    <span className="flex items-center gap-2 justify-center"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg> مشاهده پروژه‌ها</span>
                                </Button>
                                <Button fullWidth variant="ghost" onClick={() => router.push('/contractors')}>
                                    <span className="flex items-center gap-2 justify-center"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg> لیست برق‌کاران</span>
                                </Button>
                            </div>
                        </Card>

                        <Card className="p-6">
                            <h3 className="text-lg font-semibold mb-4">پروژه‌های در حال انجام</h3>
                            {myProjects.filter(p => p.status === 'IN_PROGRESS').length === 0 ? (
                                <p className="text-gray-500 text-sm">پروژه فعال ندارید.</p>
                            ) : (
                                <div className="space-y-3">
                                    {myProjects.filter(p => p.status === 'IN_PROGRESS').map(project => (
                                        <div key={project.id} className="border-b pb-3 last:border-0">
                                            <p className="font-medium text-sm mb-2">{project.title}</p>
                                            <div className="flex gap-2">
                                                <Button size="sm" variant="secondary" onClick={() => router.push(`/projects/${project.id}`)}>مدیریت</Button>
                                                <Button size="sm" variant="ghost" className="text-green-600" onClick={() => router.push(`/projects/${project.id}?tab=progress`)}>
                                                    <span className="flex items-center gap-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg> گزارش کار</span>
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Card>
                    </div>

                    <Card className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold">پروژه‌های اخیر</h3>
                            <Link href={`/projects/my?clientId=${user.id}`} className="text-green-600 text-sm hover:underline">مشاهده همه</Link>
                        </div>
                        {myProjects.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">هنوز پروژه‌ای ثبت نکرده‌اید</div>
                        ) : (
                            <div className="space-y-4">
                                {myProjects.slice(0, 5).map((project) => <ProjectRow key={project.id} {...project} />)}
                            </div>
                        )}
                    </Card>
                </>
            )}
        </div>
    );
}

function ContractorDashboard({ user }: DashboardProps) {
    const [stats, setStats] = useState<StatsData | null>(null);
    const [openProjects, setOpenProjects] = useState<ProjectData[]>([]);
    const [myProjects, setMyProjects] = useState<ProjectData[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const loadData = async () => {
            try {
                const openRes = await get<ServiceResponse<PaginatedResponse>>('/projects?size=5');
                if (openRes?.data && openRes.data[0]?.content) setOpenProjects(openRes.data[0].content);

                if (user?.id) {
                    const assignedRes = await get<ServiceResponse<PaginatedResponse>>(`/projects/assigned?contractorId=${user.id}&size=5`);
                    if (assignedRes?.data && assignedRes.data[0]?.content) {
                        setMyProjects(assignedRes.data[0].content);
                    }
                    const statsRes = await get<StatsData>(`/stats/user?userId=${user.id}&role=CONTRACTOR`);
                    if (statsRes) {
                        setStats(statsRes);
                    }
                }
            } catch (error) {
                console.error('Failed to load dashboard:', error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [user?.id]);

    const statCards = [
        { label: 'پروژه‌های فعال', value: stats?.active || 0, icon: <IconWrench /> },
        { label: 'فرصت‌های جدید', value: stats?.opportunities || 0, icon: <IconOpportunity /> },
        { label: 'تکمیل شده', value: stats?.completed || 0, icon: <IconComplete /> },
        { label: 'کل پروژه‌ها', value: stats?.total || 0, icon: <IconFolder /> },
    ];

    const handleSwitchRole = async () => {
        try {
            setLoading(true);
            const response = await post<{ data: any[] }>('/user/switch-role');
            if (response && response.data && response.data.length > 0) {
                const newUser = response.data[0];
                const token = newUser.token;
                localStorage.setItem('user', JSON.stringify(newUser));
                if (token) localStorage.setItem('token', token);
                window.location.reload();
            }
        } catch (err) {
            console.error('Switch role failed', err);
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-2xl font-bold text-gray-900">داشبورد پیمانکار</h1>
                <Button variant="secondary" onClick={handleSwitchRole} loading={loading}>
                    <span className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                        تغییر به حساب کارفرما
                    </span>
                </Button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
            ) : (
                <>
                    {/* Due Reports Section */}
                    <Card className="p-6 mb-8 bg-gradient-to-l from-orange-50 to-white border border-orange-100">
                        <div className="flex items-center gap-2 mb-4">
                            <svg className="w-7 h-7 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" /></svg>
                            <h3 className="text-lg font-bold text-orange-900">گزارش‌های نیازمند اقدام</h3>
                        </div>
                        {myProjects.filter(p => p.status === 'IN_PROGRESS').length === 0 ? (
                            <div className="flex items-center gap-2 text-green-700 bg-green-50 p-3 rounded-lg">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                <p>همه گزارش‌ها به‌روز هستند یا پروژه فعالی ندارید.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {myProjects.filter(p => p.status === 'IN_PROGRESS').map(p => (
                                    <div key={p.id} className="flex flex-wrap items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-orange-100">
                                        <div className="mb-2 sm:mb-0">
                                            <Link href={`/projects/${p.id}`} className="font-bold text-gray-800 hover:text-green-600 transition-colors">{p.title}</Link>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                                    تناوب گزارش: هفتگی
                                                </span>
                                            </div>
                                        </div>
                                        <Button size="sm" variant="primary" className="bg-orange-500 hover:bg-orange-600 border-none" onClick={() => router.push(`/projects/${p.id}/report`)}>
                                            <span className="flex items-center gap-1">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                                ارسال گزارش
                                            </span>
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        {statCards.map((stat, i) => <StatCard key={i} {...stat} />)}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card className="p-6">
                            <h3 className="text-lg font-semibold mb-4">فرصت‌های جدید</h3>
                            {openProjects.length === 0 ? (
                                <p className="text-gray-500 text-center py-4">پروژه جدیدی وجود ندارد</p>
                            ) : (
                                <div className="space-y-3">
                                    {openProjects.slice(0, 3).map((project) => (
                                        <Link key={project.id} href={`/projects/${project.id}`} className="block p-3 border rounded-xl hover:border-green-300">
                                            <p className="font-medium">{project.title}</p>
                                            <span className="text-sm text-gray-500 flex items-center gap-1">
                                                <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                {project.budgetMin && project.budgetMax ? `${(project.budgetMin / 1000000).toFixed(0)}-${(project.budgetMax / 1000000).toFixed(0)} تومان` : 'توافقی'}
                                            </span>
                                        </Link>
                                    ))}
                                    <Button fullWidth variant="secondary" onClick={() => router.push('/projects')}>مشاهده همه پروژه‌ها</Button>
                                </div>
                            )}
                            <div className="border-t mt-4 pt-4 space-y-2">
                                <Button fullWidth variant="ghost" onClick={() => router.push('/messages')}>
                                    <span className="flex items-center gap-2 justify-center"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg> پیام‌ها</span>
                                </Button>
                                <Button fullWidth variant="ghost" onClick={() => router.push('/notifications')}>
                                    <span className="flex items-center gap-2 justify-center"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg> اعلان‌ها</span>
                                </Button>
                            </div>
                        </Card>

                        <Card className="p-6">
                            <h3 className="text-lg font-semibold mb-4">پروژه‌های فعال من</h3>
                            {myProjects.length === 0 ? (
                                <p className="text-gray-500 text-center py-4">پروژه فعالی ندارید</p>
                            ) : (
                                <div className="space-y-3">
                                    {myProjects.slice(0, 3).map((project) => (
                                        <div key={project.id} className="p-3 border rounded-xl hover:border-green-300 cursor-pointer transition-colors" onClick={() => router.push(`/projects/${project.id}`)}>
                                            <div className="flex justify-between items-start mb-2">
                                                <p className="font-medium">{project.title}</p>
                                                <span className="text-green-600 font-semibold">{project.percentComplete || 0}%</span>
                                            </div>
                                            <div className="w-full h-2 bg-gray-200 rounded-full mb-3">
                                                <div className="h-full bg-green-500 rounded-full" style={{ width: `${project.percentComplete || 0}%` }} />
                                            </div>
                                            <div className="flex justify-end">
                                                <Button size="sm" variant="secondary" className="text-xs" onClick={(e) => {
                                                    e.stopPropagation();
                                                    router.push(`/projects/${project.id}/report`);
                                                }}>
                                                    <span className="flex items-center gap-1"><svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg> ثبت گزارش پیشرفت</span>
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Card>
                    </div>
                </>
            )}
        </div>
    );
}

function AdminDashboard({ }: DashboardProps) {
    const [stats, setStats] = useState<StatsData | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const loadData = async () => {
            try {
                const statsRes = await get<StatsData>('/stats');
                if (statsRes) setStats(statsRes);
            } catch (error) {
                console.error('Failed to load stats:', error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const statCards = [
        { label: 'پیمانکاران', value: stats?.contractorsCount || 0, icon: <IconWorker /> },
        { label: 'کارفرمایان', value: stats?.clientsCount || 0, icon: <IconClient /> },
        { label: 'پروژه‌ها', value: stats?.projectsCount || 0, icon: <IconActive /> },
        { label: 'کل کاربران', value: (stats?.contractorsCount || 0) + (stats?.clientsCount || 0), icon: <IconUsers /> },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-8">پنل مدیریت</h1>

            {loading ? (
                <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
            ) : (
                <>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        {statCards.map((stat, i) => <StatCard key={i} {...stat} />)}
                    </div>

                    <Card className="p-6">
                        <h3 className="text-lg font-semibold mb-4">دسترسی سریع</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <Button variant="secondary" onClick={() => router.push('/projects')}>مدیریت پروژه‌ها</Button>
                            <Button variant="secondary" onClick={() => router.push('/contractors')}>لیست پیمانکاران</Button>
                        </div>
                    </Card>
                </>
            )}
        </div>
    );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
    return (
        <div className="border-2 border-green-500 rounded-xl p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center text-green-600 shrink-0">
                    {icon}
                </div>
                <div className="min-w-0">
                    <p className="text-xs text-gray-500 truncate">{label}</p>
                    <p className="text-xl font-bold text-gray-900">{value.toLocaleString('fa-IR')}</p>
                </div>
            </div>
        </div>
    );
}

function ProjectRow({ id, title, status, percentComplete, proposalCount }: ProjectData) {
    const statusLabels: Record<string, { text: string; variant: 'success' | 'primary' | 'info' | 'default' }> = {
        OPEN: { text: 'باز', variant: 'success' }, IN_PROGRESS: { text: 'در حال اجرا', variant: 'primary' }, COMPLETED: { text: 'تکمیل شده', variant: 'info' },
    };
    const s = statusLabels[status] || { text: status, variant: 'default' as const };
    return (
        <Link href={`/projects/${id}`} className="block">
            <div className="flex items-center justify-between p-4 border rounded-xl hover:border-green-300 transition-colors">
                <div className="flex-1">
                    <p className="font-medium">{title}</p>
                    {percentComplete !== undefined && percentComplete > 0 && (
                        <div className="w-32 h-2 bg-gray-200 rounded-full mt-2">
                            <div className="h-full bg-green-500 rounded-full" style={{ width: `${percentComplete}%` }} />
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-3">
                    {proposalCount && proposalCount > 0 && <span className="text-sm text-gray-500">{proposalCount} پیشنهاد</span>}
                    <Badge variant={s.variant}>{s.text}</Badge>
                </div>
            </div>
        </Link>
    );
}
