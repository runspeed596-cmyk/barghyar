'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { get } from '@/lib/api';
import { Card, Badge, Button, LoadingSpinner } from '@/components/common/UIComponents';

interface Installment {
    id: string;
    amount: number;
    dueDate: string;
    status: 'PENDING' | 'PAID' | 'OVERDUE';
    paidAt?: string;
}

interface InstallmentPlan {
    projectId: string;
    projectTitle?: string;
    totalAmount: number;
    installments: Installment[];
}

export default function InstallmentsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { isAuthenticated } = useAuth();
    const router = useRouter();

    const [plan, setPlan] = useState<InstallmentPlan | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login');
            return;
        }

        const loadInstallments = async () => {
            try {
                const response = await get<InstallmentPlan>(`/projects/${id}/installments`);
                setPlan(response);
            } catch (err) {
                setError('خطا در بارگذاری اقساط');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        loadInstallments();
    }, [id, isAuthenticated, router]);

    const statusLabels: Record<string, { text: string; variant: 'warning' | 'success' | 'danger' }> = {
        PENDING: { text: 'در انتظار', variant: 'warning' },
        PAID: { text: 'پرداخت شده', variant: 'success' },
        OVERDUE: { text: 'سررسید گذشته', variant: 'danger' },
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center" dir="rtl">
                <div className="text-center">
                    <div className="mb-4"><svg className="w-16 h-16 text-red-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">{error}</h2>
                    <Button onClick={() => router.back()}>بازگشت</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50" dir="rtl">
            {/* Header */}
            <header className="bg-white border-b sticky top-0 z-50">
                <div className="max-w-3xl mx-auto px-4 py-4">
                    <div className="flex items-center gap-4">
                        <Link
                            href="/"
                            className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center"
                        >
                            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </Link>
                        <h1 className="text-xl font-bold text-gray-900">اقساط پروژه</h1>
                    </div>
                </div>
            </header>

            <main className="max-w-3xl mx-auto px-4 py-8">
                {/* Summary */}
                <Card className="p-6 mb-6">
                    <h2 className="text-lg font-bold mb-4">خلاصه اقساط</h2>
                    <div className="flex justify-between py-3 border-b">
                        <span className="text-gray-600">مبلغ کل</span>
                        <span className="font-bold text-lg">
                            {plan ? (plan.totalAmount / 10000000).toFixed(1) : 0} میلیون تومان
                        </span>
                    </div>
                    <div className="flex justify-between py-3">
                        <span className="text-gray-600">تعداد اقساط</span>
                        <span className="font-bold">{plan?.installments?.length || 0} قسط</span>
                    </div>
                </Card>

                {/* Installments List */}
                <div className="space-y-4">
                    {plan?.installments?.map((inst, index) => {
                        const status = statusLabels[inst.status] || { text: inst.status, variant: 'warning' as const };
                        return (
                            <Card key={inst.id} className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-bold">قسط {(index + 1).toLocaleString('fa-IR')}</h3>
                                    <Badge variant={status.variant}>{status.text}</Badge>
                                </div>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">مبلغ</span>
                                        <span className="font-semibold">
                                            {(inst.amount / 10000000).toFixed(1)} میلیون تومان
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">سررسید</span>
                                        <span>{inst.dueDate}</span>
                                    </div>
                                    {inst.paidAt && (
                                        <div className="flex justify-between text-green-600">
                                            <span>تاریخ پرداخت</span>
                                            <span>{inst.paidAt}</span>
                                        </div>
                                    )}
                                </div>
                                {inst.status === 'PENDING' && (
                                    <Button fullWidth className="mt-4" size="sm">
                                        پرداخت قسط
                                    </Button>
                                )}
                            </Card>
                        );
                    })}
                </div>

                <div className="mt-6">
                    <Button fullWidth variant="secondary" onClick={() => router.push(`/projects/${id}`)}>
                        بازگشت به پروژه
                    </Button>
                </div>
            </main>
        </div>
    );
}
