'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { get, post } from '@/lib/api';
import { Card, Badge, Button, LoadingSpinner } from '@/components/common/UIComponents';

interface EscrowData {
    id: string;
    status: string;
    amount: number;
    projectId: string;
    projectTitle?: string;
}

export default function PaymentStatusPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { isAuthenticated } = useAuth();
    const router = useRouter();

    const [escrow, setEscrow] = useState<EscrowData | null>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login');
            return;
        }

        const loadEscrowData = async () => {
            try {
                const response = await get<EscrowData>(`/payments/escrow/${id}`);
                setEscrow(response);
            } catch (err) {
                setError('خطا در بارگذاری اطلاعات پرداخت');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        loadEscrowData();
    }, [id, isAuthenticated, router]);

    const handlePay = async () => {
        setActionLoading(true);
        try {
            const response = await post<{ paymentLink?: string }>(`/payments/escrow/${id}/pay`, {});
            if (response.paymentLink) {
                window.location.href = response.paymentLink;
            }
        } catch (err) {
            console.error('Payment failed:', err);
        } finally {
            setActionLoading(false);
        }
    };

    const handleRelease = async () => {
        setActionLoading(true);
        try {
            await post(`/payments/escrow/${id}/release`, {});
            router.push(`/projects/${id}`);
        } catch (err) {
            console.error('Release failed:', err);
        } finally {
            setActionLoading(false);
        }
    };

    const statusLabels: Record<string, { text: string; variant: 'warning' | 'primary' | 'success' | 'danger' }> = {
        PENDING: { text: 'در انتظار پرداخت', variant: 'warning' },
        FUNDED: { text: 'پرداخت شده', variant: 'primary' },
        RELEASED: { text: 'آزاد شده', variant: 'success' },
        DISPUTED: { text: 'اعتراض', variant: 'danger' },
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (error || !escrow) {
        return (
            <div className="min-h-screen flex items-center justify-center" dir="rtl">
                <div className="text-center">
                    <div className="mb-4"><svg className="w-16 h-16 text-red-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">{error || 'اطلاعات پرداخت یافت نشد'}</h2>
                    <Button onClick={() => router.back()}>بازگشت</Button>
                </div>
            </div>
        );
    }

    const status = statusLabels[escrow.status] || { text: escrow.status, variant: 'warning' as const };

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
                        <h1 className="text-xl font-bold text-gray-900">وضعیت پرداخت</h1>
                    </div>
                </div>
            </header>

            <main className="max-w-3xl mx-auto px-4 py-8">
                <Card className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold">جزئیات پرداخت</h2>
                        <Badge variant={status.variant}>{status.text}</Badge>
                    </div>

                    <div className="space-y-4 mb-6">
                        <div className="flex justify-between py-3 border-b">
                            <span className="text-gray-600">مبلغ</span>
                            <span className="font-bold">
                                {(escrow.amount / 10000000).toFixed(1)} میلیون تومان
                            </span>
                        </div>
                        <div className="flex justify-between py-3 border-b">
                            <span className="text-gray-600">شناسه</span>
                            <span className="font-mono text-sm">{escrow.id}</span>
                        </div>
                    </div>

                    {escrow.status === 'PENDING' && (
                        <Button fullWidth onClick={handlePay} loading={actionLoading}>
                            پرداخت از طریق درگاه
                        </Button>
                    )}

                    {escrow.status === 'FUNDED' && (
                        <div className="space-y-3">
                            <Button fullWidth variant="success" onClick={handleRelease} loading={actionLoading}>
                                تایید تحویل و آزاد کردن وجه
                            </Button>
                            <Button fullWidth variant="danger">
                                ثبت اعتراض
                            </Button>
                        </div>
                    )}

                    <div className="mt-6">
                        <Button fullWidth variant="secondary" onClick={() => router.push(`/projects/${id}`)}>
                            بازگشت به پروژه
                        </Button>
                    </div>
                </Card>
            </main>
        </div>
    );
}
