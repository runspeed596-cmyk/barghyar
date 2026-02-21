'use client';

import { useEffect, useState } from 'react';
import { get } from '@/lib/api';
import { Users, Briefcase, FileText, TrendingUp } from 'lucide-react';

interface DashboardStats {
    totalUsers: number;
    contractors: number;
    clients: number;
    admins: number;
    totalJobs: number;
    totalApplications: number;
    totalResumes: number;
    jobDates: string[];
    userDates: string[];
}

interface ServiceResponse {
    data: DashboardStats[];
    status: string;
}

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await get<ServiceResponse>('/admin/users/stats');
                if (response.data && response.data.length > 0) {
                    setStats(response.data[0]);
                }
            } catch (error) {
                console.error('Failed to fetch stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
            </div>
        );
    }

    const statCards = [
        {
            title: 'کل کاربـران',
            value: stats?.totalUsers || 0,
            icon: Users,
            color: 'bg-blue-500',
            desc: 'تعداد کل کاربران ثبت نام شده'
        },
        {
            title: 'پیمانکاران',
            value: stats?.contractors || 0,
            icon: Briefcase,
            color: 'bg-emerald-500',
            desc: 'متخصصین آماده به کار'
        },
        {
            title: 'پروژه‌هـا',
            value: stats?.totalJobs || 0,
            icon: FileText,
            color: 'bg-amber-500',
            desc: 'کل پروژه‌های ثبت شده'
        },
        {
            title: 'درخواست‌ها',
            value: stats?.totalApplications || 0,
            icon: TrendingUp,
            color: 'bg-purple-500',
            desc: 'پیشنهادات ارسال شده'
        },
    ];

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">داشبورد مدیریـت</h1>
                    <p className="text-gray-500 mt-1">خلاصه‌ای از وضعیت سیستم</p>
                </div>
                <div className="flex gap-2">
                    <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition">
                        به‌روزرسانی
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <div key={index} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-gray-500 text-sm font-medium mb-1">{stat.title}</p>
                                    <h3 className="text-3xl font-bold text-gray-800">{stat.value.toLocaleString('fa-IR')}</h3>
                                </div>
                                <div className={`p-3 rounded-xl ${stat.color} bg-opacity-10`}>
                                    <Icon className={`w-6 h-6 ${stat.color.replace('bg-', 'text-')}`} />
                                </div>
                            </div>
                            <div className="mt-4 flex items-center text-xs text-gray-400">
                                <span>{stat.desc}</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Detailed Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
                        <Users className="w-5 h-5 text-blue-500" />
                        تفکیک کاربران
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                                {Math.round((stats?.clients || 0) / (stats?.totalUsers || 1) * 100)}%
                            </div>
                            <div>
                                <p className="text-sm font-bold text-gray-800">کارفرمایان</p>
                                <p className="text-xs text-gray-500">{stats?.clients.toLocaleString('fa-IR')} نفر</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 font-bold">
                                {Math.round((stats?.contractors || 0) / (stats?.totalUsers || 1) * 100)}%
                            </div>
                            <div>
                                <p className="text-sm font-bold text-gray-800">پیمانکاران</p>
                                <p className="text-xs text-gray-500">{stats?.contractors.toLocaleString('fa-IR')} نفر</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-bold">
                                {Math.round((stats?.admins || 0) / (stats?.totalUsers || 1) * 100)}%
                            </div>
                            <div>
                                <p className="text-sm font-bold text-gray-800">مدیران</p>
                                <p className="text-xs text-gray-500">{stats?.admins.toLocaleString('fa-IR')} نفر</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
                        <Briefcase className="w-5 h-5 text-amber-500" />
                        وضعیت سیستم
                    </h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center py-3 border-b border-gray-50">
                            <span className="text-sm text-gray-600">رزومه‌های ثبت شده</span>
                            <span className="font-bold text-gray-800">{stats?.totalResumes.toLocaleString('fa-IR')}</span>
                        </div>
                        <div className="flex justify-between items-center py-3 border-b border-gray-50">
                            <span className="text-sm text-gray-600">میانگین درخواست/پروژه</span>
                            <span className="font-bold text-gray-800">
                                {stats?.totalJobs ? Number((stats.totalApplications / stats.totalJobs).toFixed(1)).toLocaleString('fa-IR') : '۰'}
                            </span>
                        </div>
                        <div className="flex justify-between items-center py-3">
                            <span className="text-sm text-gray-600">نسخه سیستم</span>
                            <span className="font-bold text-emerald-600 font-mono text-sm">v1.0.0</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
