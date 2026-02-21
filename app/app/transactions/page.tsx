'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { get } from '@/lib/api';
import { Card, Badge, Button, LoadingSpinner } from '@/components/common/UIComponents';

interface Transaction {
    id: string;
    type: 'PAYMENT' | 'REFUND' | 'RELEASE';
    amount: number;
    status: 'SUCCESS' | 'FAILED' | 'PENDING';
    description?: string;
    projectTitle?: string;
    createdAt: string;
}

interface PaginatedResponse {
    content: Transaction[];
    totalPages: number;
}

export default function TransactionHistoryPage() {
    const { isAuthenticated, user } = useAuth();
    const router = useRouter();

    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login');
            return;
        }

        const loadTransactions = async () => {
            try {
                const response = await get<PaginatedResponse>(`/transactions?userId=${user?.id}&page=${page}&size=10`);
                setTransactions(response.content || []);
                setTotalPages(response.totalPages || 0);
            } catch (error) {
                console.error('Failed to load transactions:', error);
            } finally {
                setLoading(false);
            }
        };
        loadTransactions();
    }, [isAuthenticated, router, user?.id, page]);

    const typeLabels: Record<string, string> = { PAYMENT: 'پرداخت', REFUND: 'بازگشت وجه', RELEASE: 'آزادسازی' };
    const statusLabels: Record<string, { text: string; variant: 'success' | 'danger' | 'warning' }> = {
        SUCCESS: { text: 'موفق', variant: 'success' },
        FAILED: { text: 'ناموفق', variant: 'danger' },
        PENDING: { text: 'در انتظار', variant: 'warning' },
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-8">تاریخچه تراکنش‌ها</h1>

            {loading ? (
                <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
            ) : transactions.length === 0 ? (
                <Card className="p-8 text-center">
                    <div className="mb-4"><svg className="w-16 h-16 text-gray-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg></div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">تراکنشی یافت نشد</h2>
                    <p className="text-gray-600">هنوز هیچ تراکنشی انجام نداده‌اید</p>
                </Card>
            ) : (
                <>
                    <div className="space-y-4 mb-8">
                        {transactions.map((tx) => {
                            const status = statusLabels[tx.status] || { text: tx.status, variant: 'warning' as const };
                            return (
                                <Card key={tx.id} className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-bold text-gray-900">{typeLabels[tx.type] || tx.type}</span>
                                                <Badge variant={status.variant}>{status.text}</Badge>
                                            </div>
                                            {tx.projectTitle && <p className="text-sm text-gray-600">{tx.projectTitle}</p>}
                                            <p className="text-xs text-gray-400 mt-2">{tx.createdAt}</p>
                                        </div>
                                        <p className={`text-lg font-bold ${tx.type === 'REFUND' ? 'text-green-600' : 'text-gray-900'}`}>
                                            {tx.type === 'REFUND' ? '+' : '-'}{(tx.amount / 10000000).toFixed(1)} تومان
                                        </p>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>

                    {totalPages > 1 && (
                        <div className="flex justify-center gap-2">
                            <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} className="px-4 py-2 rounded-lg bg-white border disabled:opacity-50">قبلی</button>
                            <span className="px-4 py-2 text-gray-600">صفحه {(page + 1).toLocaleString('fa-IR')} از {totalPages.toLocaleString('fa-IR')}</span>
                            <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1} className="px-4 py-2 rounded-lg bg-white border disabled:opacity-50">بعدی</button>
                        </div>
                    )}
                </>
            )}

            <div className="mt-8">
                <Button fullWidth variant="secondary" onClick={() => router.push('/dashboard')}>بازگشت به داشبورد</Button>
            </div>
        </div>
    );
}
