'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { get, put, del } from '@/lib/api';
import { Search, Filter, Briefcase, MapPin, AlertCircle, CheckCircle, XCircle, Trash } from 'lucide-react';

interface JobPosting {
    id: number;
    title: string;
    description: string;
    budgetMin: number;
    budgetMax: number;
    status: string; // OPEN, IN_PROGRESS, COMPLETED, CANCELLED
    createdAt: string;
    city: { name: string };
    client: { fullName: string };
}

interface PageResponse {
    content: JobPosting[];
    totalPages: number;
    totalElements: number;
    number: number;
    size: number;
}

interface ServiceResponse {
    data: PageResponse[];
    status: string;
}

export default function AdminProjectsPage() {
    const [jobs, setJobs] = useState<JobPosting[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);

    const [totalElements, setTotalElements] = useState(0);

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStatus, setSelectedStatus] = useState<string>('');

    const fetchJobs = useCallback(async (pageIndex: number) => {
        setLoading(true);
        try {
            let url = `/admin/projects?pageIndex=${pageIndex}&pageSize=10`;
            if (searchQuery) url += `&search=${searchQuery}`;
            if (selectedStatus) url += `&status=${selectedStatus}`;

            const response = await get<ServiceResponse>(url);
            if (response.data && response.data.length > 0) {
                const pageData = response.data[0];
                setJobs(pageData.content);

                setTotalElements(pageData.totalElements);
                setPage(pageData.number);
            } else {
                setJobs([]);
            }
        } catch (error) {
            console.error('Failed to fetch jobs:', error);
        } finally {
            setLoading(false);
        }
    }, [searchQuery, selectedStatus]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchJobs(0);
        }, 500);
        return () => clearTimeout(timer);
    }, [fetchJobs]);

    const handleDeactivate = async (id: number) => {
        if (!confirm('آیا از غیرفعال کردن این پروژه اطمینان دارید؟')) return;
        try {
            await put(`/api/admin/jobs/${id}/deactivate`);
            fetchJobs(page);
        } catch {
            alert('خطا در غیرفعال کردن پروژه');
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('آیا از حذف این پروژه اطمینان دارید؟ این عملیات قابل بازگشت نیست.')) return;
        try {
            await del(`/admin/projects/${id}`);
            fetchJobs(page);
        } catch {
            alert('خطا در حذف پروژه');
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'OPEN': return <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full flex items-center gap-1 w-fit"><CheckCircle className="w-3 h-3" /> فعال</span>;
            case 'IN_PROGRESS': return <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full flex items-center gap-1 w-fit"><Briefcase className="w-3 h-3" /> در حال انجام</span>;
            case 'COMPLETED': return <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full flex items-center gap-1 w-fit"><CheckCircle className="w-3 h-3" /> تکمیل شده</span>;
            case 'CANCELLED': return <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full flex items-center gap-1 w-fit"><XCircle className="w-3 h-3" /> لغو شده</span>;
            default: return <span className="bg-gray-100 text-gray-500 text-xs px-2 py-1 rounded-full">{status}</span>;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">مدیریت پروژه‌ها</h1>
                    <p className="text-gray-500 mt-1">لیست تمام پروژه‌های ثبت شده ({totalElements} مورد)</p>
                </div>
                <div className="flex gap-3">
                    <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-2">
                        <Filter className="w-4 h-4 text-gray-500" />
                        <select
                            className="p-2 bg-transparent text-sm outline-none border-none text-gray-600"
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                        >
                            <option value="">همه وضعیت‌ها</option>
                            <option value="OPEN">فعال</option>
                            <option value="IN_PROGRESS">در حال انجام</option>
                            <option value="COMPLETED">تکمیل شده</option>
                            <option value="CANCELLED">لغو شده</option>
                        </select>
                    </div>
                    <button className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 flex items-center gap-2">
                        <Briefcase className="w-4 h-4" /> پروژه جدید
                    </button>
                </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
                <Search className="w-5 h-5 text-gray-400" />
                <input
                    type="text"
                    placeholder="جستجو در عنوان یا توضیحات..."
                    className="flex-1 bg-transparent border-none outline-none text-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right">
                        <thead className="bg-gray-50 text-gray-500 font-medium">
                            <tr>
                                <th className="px-6 py-4">عنوان پروژه</th>
                                <th className="px-6 py-4">کارفرما</th>
                                <th className="px-6 py-4">بودجه (تومان)</th>
                                <th className="px-6 py-4">شهر</th>
                                <th className="px-6 py-4">تاریخ ثبت</th>
                                <th className="px-6 py-4">وضعیت</th>
                                <th className="px-6 py-4 text-left">عملیات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                                        <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-600 mr-2"></div>
                                        در حال بارگذاری...
                                    </td>
                                </tr>
                            ) : jobs.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                                        هیچ پروژه‌ای یافت نشد.
                                    </td>
                                </tr>
                            ) : (
                                jobs.map((job) => (
                                    <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-900">{job.title}</div>
                                            <div className="text-xs text-gray-500 truncate max-w-xs">{job.description.substring(0, 50)}...</div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {job.client?.fullName || 'ناشناس'}
                                        </td>
                                        <td className="px-6 py-4 font-mono font-medium text-emerald-600">
                                            {job.budgetMin ? job.budgetMin.toLocaleString('fa-IR') : '0'}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            <div className="flex items-center gap-1">
                                                <MapPin className="w-3 h-3 text-gray-400" />
                                                {job.city?.name || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 text-xs">
                                            {new Date(job.createdAt).toLocaleDateString('fa-IR')}
                                        </td>
                                        <td className="px-6 py-4">
                                            {getStatusBadge(job.status)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-end gap-2">
                                                <Link
                                                    href={`/projects/${job.id}`}
                                                    target="_blank"
                                                    className="p-2 hover:bg-blue-50 text-blue-500 rounded-lg transition"
                                                    title="مشاهده"
                                                >
                                                    <CheckCircle className="w-4 h-4" />
                                                </Link>
                                                <button
                                                    onClick={() => handleDeactivate(job.id)}
                                                    className="p-2 hover:bg-orange-50 text-orange-500 rounded-lg transition"
                                                    title="غیرفعال کردن"
                                                >
                                                    <AlertCircle className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(job.id)}
                                                    className="p-2 hover:bg-red-50 text-red-500 rounded-lg transition"
                                                    title="حذف"
                                                >
                                                    <Trash className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
