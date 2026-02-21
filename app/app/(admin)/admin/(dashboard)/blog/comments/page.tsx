'use client';

import { useState, useEffect } from 'react';
import { get, put, del } from '@/lib/api';
import { MessagesSquare, Trash, Check, X } from 'lucide-react';
import { Card, LoadingSpinner, Badge } from '@/components/common/UIComponents';
import Link from 'next/link';

interface Comment {
    id: number;
    content: string;
    isApproved: boolean;
    createdAt: string;
    user: {
        id: number;
        fullName: string;
        username: string;
        profileImage?: string;
    };
    post: {
        id: number;
        title: string;
        slug: string;
    };
}

interface PageResponse<T> {
    content: T[];
    totalPages: number;
    totalElements: number;
    number: number;
    size: number;
}

interface ServiceResponse<T> {
    data: T[];
}

export default function AdminCommentsPage() {
    const [comments, setComments] = useState<Comment[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const fetchComments = async (pageIndex: number) => {
        setLoading(true);
        try {
            const res = await get<ServiceResponse<PageResponse<Comment>>>(`/admin/blog/comments?pageIndex=${pageIndex}&pageSize=20`);
            if (res.data && res.data.length > 0) {
                const pageData = res.data[0];
                setComments(pageData.content);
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
        fetchComments(0);
    }, []);

    const handleApprove = async (id: number, isApproved: boolean) => {
        try {
            await put(`/admin/blog/comments/${id}/approve`, { isApproved });
            fetchComments(page);
        } catch {
            alert('خطا در تغییر وضعیت نظر');
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('آیا از حذف این نظر اطمینان دارید؟')) return;
        try {
            await del(`/admin/blog/comments/${id}`);
            fetchComments(page);
        } catch {
            alert('خطا در حذف نظر');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">مدیریت دیدگاه‌ها</h1>
                    <p className="text-gray-500 mt-1">تایید، رد یا حذف نظرات کاربران</p>
                </div>
            </div>

            <Card className="p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-right bg-white dark:bg-slate-900 border-collapse">
                        <thead className="bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-gray-300 text-sm">
                            <tr>
                                <th className="px-6 py-4 rounded-tr-lg">کاربر</th>
                                <th className="px-6 py-4">مقاله</th>
                                <th className="px-6 py-4 w-1/3">متن نظر</th>
                                <th className="px-6 py-4">تاریخ</th>
                                <th className="px-6 py-4">وضعیت</th>
                                <th className="px-6 py-4 rounded-tl-lg">عملیات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="py-12 text-center text-gray-500">
                                        <div className="flex justify-center flex-col items-center gap-2">
                                            <LoadingSpinner />
                                            در حال دریافت نظرات...
                                        </div>
                                    </td>
                                </tr>
                            ) : comments.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-12 text-center text-gray-500">
                                        <div className="flex flex-col items-center gap-2">
                                            <MessagesSquare className="w-10 h-10 text-gray-300" />
                                            هیچ نظری یافت نشد.
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                comments.map((comment) => (
                                    <tr key={comment.id} className={`hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors ${!comment.isApproved ? 'bg-amber-50/50 dark:bg-amber-900/10' : ''}`}>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-medium text-gray-800 dark:text-gray-200">{comment.user?.fullName || 'ناشناس'}</span>
                                                <span className="text-xs text-gray-400">{comment.user?.username}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {comment.post ? (
                                                <Link href={`/blog/${comment.post.slug || comment.post.id}`} target="_blank" className="text-indigo-600 hover:text-indigo-800 text-sm hover:underline line-clamp-1">
                                                    {comment.post.title}
                                                </Link>
                                            ) : (
                                                <span className="text-gray-400 text-sm">مقاله حذف شده</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2" title={comment.content}>
                                                {comment.content}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 text-xs font-mono">
                                            {new Date(comment.createdAt).toLocaleDateString('fa-IR')}
                                        </td>
                                        <td className="px-6 py-4">
                                            {comment.isApproved ? (
                                                <Badge variant="success">تایید شده</Badge>
                                            ) : (
                                                <Badge variant="warning">در انتظار تایید</Badge>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                {!comment.isApproved ? (
                                                    <button
                                                        onClick={() => handleApprove(comment.id, true)}
                                                        className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors border border-emerald-200"
                                                        title="تایید"
                                                    >
                                                        <Check className="w-4 h-4" />
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => handleApprove(comment.id, false)}
                                                        className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors border border-amber-200"
                                                        title="عدم تایید"
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDelete(comment.id)}
                                                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-red-200"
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

                {/* Pagination (Simplified) */}
                {totalPages > 1 && (
                    <div className="p-4 border-t border-gray-100 dark:border-slate-800 flex justify-center gap-2">
                        <button
                            disabled={page === 0}
                            onClick={() => fetchComments(page - 1)}
                            className="px-3 py-1 bg-gray-100 rounded disabled:opacity-50"
                        >
                            قبلی
                        </button>
                        <span className="px-3 py-1">
                            صفحه {page + 1} از {totalPages}
                        </span>
                        <button
                            disabled={page === totalPages - 1}
                            onClick={() => fetchComments(page + 1)}
                            className="px-3 py-1 bg-gray-100 rounded disabled:opacity-50"
                        >
                            بعدی
                        </button>
                    </div>
                )}
            </Card>
        </div>
    );
}
