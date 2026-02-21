'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { get } from '@/lib/api';
import { Card, Button, LoadingSpinner } from '@/components/common/UIComponents';

interface TransactionStatus {
    status: 'SUCCESS' | 'FAILED' | 'PENDING';
    message?: string;
    orderId?: string;
    projectId?: string;
}

function PaymentCallbackContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [status, setStatus] = useState<TransactionStatus | null>(null);
    const [loading, setLoading] = useState(true);

    const orderId = searchParams.get('order_id') || searchParams.get('id');
    const paymentStatus = searchParams.get('status');

    useEffect(() => {
        const verifyPayment = async () => {
            if (!orderId) {
                setStatus({ status: 'FAILED', message: 'شناسه تراکنش یافت نشد' });
                setLoading(false);
                return;
            }

            try {
                const response = await get<TransactionStatus>(`/payments/transactions/${orderId}/status`);
                setStatus(response);
            } catch {
                setStatus({
                    status: paymentStatus === '10' || paymentStatus === '100' ? 'SUCCESS' : 'FAILED',
                    message: paymentStatus === '10' || paymentStatus === '100' ? 'پرداخت با موفقیت انجام شد' : 'پرداخت ناموفق بود',
                    orderId: orderId || undefined,
                });
            } finally {
                setLoading(false);
            }
        };
        verifyPayment();
    }, [orderId, paymentStatus]);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="text-center">
                    <LoadingSpinner size="lg" className="mb-4" />
                    <p className="text-gray-600">در حال بررسی وضعیت پرداخت...</p>
                </div>
            </div>
        );
    }

    const isSuccess = status?.status === 'SUCCESS';

    return (
        <div className="flex items-center justify-center py-20 px-4">
            <Card className="max-w-md w-full p-8 text-center">
                <div className="mb-6">{isSuccess ? <svg className="w-16 h-16 text-green-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> : <svg className="w-16 h-16 text-red-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}</div>
                <h1 className={`text-2xl font-bold mb-4 ${isSuccess ? 'text-green-600' : 'text-red-600'}`}>
                    {isSuccess ? 'پرداخت موفق' : 'پرداخت ناموفق'}
                </h1>
                <p className="text-gray-600 mb-6">
                    {status?.message || (isSuccess ? 'تراکنش با موفقیت انجام شد' : 'متأسفانه پرداخت انجام نشد')}
                </p>

                {status?.orderId && (
                    <div className="bg-gray-100 rounded-xl p-4 mb-6 text-sm">
                        <span className="text-gray-500">شناسه تراکنش: </span>
                        <span className="font-mono">{status.orderId}</span>
                    </div>
                )}

                <div className="space-y-3">
                    {isSuccess && status?.projectId && (
                        <Button fullWidth onClick={() => router.push(`/projects/${status.projectId}`)}>مشاهده پروژه</Button>
                    )}
                    <Button fullWidth variant="secondary" onClick={() => router.push('/dashboard')}>بازگشت به داشبورد</Button>
                </div>
            </Card>
        </div>
    );
}

export default function PaymentCallbackPage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center py-20"><LoadingSpinner size="lg" /></div>}>
            <PaymentCallbackContent />
        </Suspense>
    );
}
