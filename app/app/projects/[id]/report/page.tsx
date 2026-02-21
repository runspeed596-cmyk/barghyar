'use client';

import React, { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { post } from '@/lib/api';
import { Button, Card, LoadingSpinner } from '@/components/common/UIComponents';
import { getTodayJalaali, parseJalaali } from '@/lib/dateUtils';

export default function SubmitReportPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { user, isAuthenticated } = useAuth();
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Form State
    const [reportDate, setReportDate] = useState<string>(getTodayJalaali());
    const [periodStartDate, setPeriodStartDate] = useState<string>('');
    const [periodEndDate, setPeriodEndDate] = useState<string>('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [percentComplete, setPercentComplete] = useState<number>(0);
    const [attachments, setAttachments] = useState<File[]>([]);
    const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
    const [uploading, setUploading] = useState(false);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const newFiles = Array.from(e.target.files);
            setAttachments(prev => [...prev, ...newFiles]);

            setUploading(true);
            try {
                const urls: string[] = [];
                for (const file of newFiles) {
                    const formData = new FormData();
                    formData.append('file', file);
                    const token = localStorage.getItem('token');
                    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'}/files/upload`, {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${token}` },
                        body: formData
                    });
                    if (res.ok) {
                        const json = await res.json();
                        if (json.data && Array.isArray(json.data) && json.data.length > 0) {
                            urls.push(json.data[0].url);
                        } else if (typeof json.data === 'string') {
                            urls.push(json.data);
                        }
                    }
                }
                setUploadedUrls(prev => [...prev, ...urls]);
            } catch (err) {
                console.error(err);
                alert('خطا در آپلود فایل');
            } finally {
                setUploading(false);
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (uploading) {
            alert('لطفاً صبر کنید تا فایل‌ها آپلود شوند');
            return;
        }

        if (!title || !description || !reportDate || !periodStartDate || !periodEndDate) {
            alert('لطفاً تمام فیلدهای اجباری را تکمیل کنید');
            return;
        }

        // Validate Jalaali Dates
        const rDate = parseJalaali(reportDate);
        const pStart = parseJalaali(periodStartDate);
        const pEnd = parseJalaali(periodEndDate);

        if (!rDate || !pStart || !pEnd) {
            alert('فرمت تاریخ‌ها نامعتبر است. لطفاً به صورت 1402/01/01 وارد کنید');
            return;
        }

        if (pStart > pEnd) {
            alert('تاریخ شروع بازه نمی‌تواند بعد از تاریخ پایان باشد');
            return;
        }

        setSubmitting(true);
        try {
            await post(`/projects/${id}/reports`, {
                title,
                content: description,
                percentComplete,
                attachments: uploadedUrls,
                reportType: 'WEEKLY',
                reportDate: rDate.toISOString(),
                periodStartDate: pStart.toISOString(),
                periodEndDate: pEnd.toISOString()
            });
            alert('گزارش با موفقیت ثبت شد');
            router.push(`/projects/${id}?tab=progress`);
        } catch (err) {
            console.error('Failed to submit report:', err);
            alert('خطا در ثبت گزارش');
        } finally {
            setSubmitting(false);
        }
    };

    if (!isAuthenticated) return <div className="p-8 text-center">لطفا وارد شوید</div>;

    return (
        <div className="min-h-screen bg-gray-50 py-8" dir="rtl">
            <div className="max-w-3xl mx-auto px-4">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">ثبت گزارش پیشرفت جدید</h1>
                    <Button variant="ghost" onClick={() => router.back()}>بازگشت</Button>
                </div>

                <Card className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Report Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">عنوان گزارش *</label>
                                <input
                                    type="text"
                                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                                    placeholder="مثلاً: گزارش هفته اول"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">تاریخ ثبت گزارش (شمسی) *</label>
                                <input
                                    type="text"
                                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none dir-ltr text-center"
                                    placeholder="1402/01/01"
                                    value={reportDate}
                                    onChange={(e) => setReportDate(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {/* Period Info */}
                        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                            <h3 className="text-sm font-bold text-blue-800 mb-3">بازه زمانی گزارش (شمسی)</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-blue-700 mb-1">از تاریخ *</label>
                                    <input
                                        type="text"
                                        className="w-full p-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dir-ltr text-center"
                                        placeholder="1402/01/01"
                                        value={periodStartDate}
                                        onChange={(e) => setPeriodStartDate(e.target.value)}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-blue-700 mb-1">تا تاریخ *</label>
                                    <input
                                        type="text"
                                        className="w-full p-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dir-ltr text-center"
                                        placeholder="1402/01/07"
                                        value={periodEndDate}
                                        onChange={(e) => setPeriodEndDate(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">شرح فعالیت‌های انجام شده *</label>
                            <textarea
                                className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none h-32"
                                placeholder="توضیحات کامل کارهای انجام شده در این دوره..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                            ></textarea>
                        </div>

                        {/* Images */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">تصاویر و مستندات</label>
                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-green-500 transition-colors">
                                <input
                                    type="file"
                                    multiple
                                    className="hidden"
                                    id="report-files"
                                    onChange={handleFileChange}
                                />
                                <label htmlFor="report-files" className="cursor-pointer flex flex-col items-center">
                                    <span className="text-3xl mb-2">📷</span>
                                    <span className="text-blue-600 font-medium">انتخاب فایل‌ها</span>
                                    <span className="text-xs text-gray-400 mt-1">تصاویر یا فایل‌های PDF</span>
                                </label>
                            </div>
                            {attachments.length > 0 && (
                                <div className="mt-4 space-y-2">
                                    {attachments.map((file, idx) => (
                                        <div key={idx} className="flex items-center justify-between bg-white p-2 border rounded-lg">
                                            <span className="text-sm truncate max-w-xs">{file.name}</span>
                                            {uploading && idx >= attachments.length - 1 ? <LoadingSpinner size="sm" /> : <span className="text-green-500 text-xs">آپلود شد</span>}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Progress Percent */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">درصد پیشرفت کل پروژه (تا این لحظه)</label>
                            <div className="flex items-center gap-4">
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600"
                                    value={percentComplete}
                                    onChange={(e) => setPercentComplete(Number(e.target.value))}
                                />
                                <span className="font-bold w-12 text-center">{percentComplete}%</span>
                            </div>
                        </div>

                        <div className="pt-4 border-t flex justify-end gap-3">
                            <Button type="button" variant="ghost" onClick={() => router.back()}>انصراف</Button>
                            <Button type="submit" variant="primary" loading={submitting} disabled={uploading}>
                                ثبت گزارش
                            </Button>
                        </div>

                    </form>
                </Card>
            </div>
        </div>
    );
}
