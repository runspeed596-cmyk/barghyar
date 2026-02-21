'use client';

import { useState } from 'react';
import { TrendingUp, Download, Search, Filter, Wallet, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

export default function AdminFinancialsPage() {
    // Mock data until backend endpoint is ready
    const [transactions] = useState([
        { id: 1024, type: 'DEPOSIT', amount: 5000000, user: 'علی محمدی', status: 'SUCCESS', date: '1402/10/12', refId: 'TRX-987654' },
        { id: 1023, type: 'WITHDRAW', amount: 2500000, user: 'رضا کریمی', status: 'PENDING', date: '1402/10/11', refId: 'TRX-987653' },
        { id: 1022, type: 'PAYMENT', amount: 12000000, user: 'شرکت برق گستر', status: 'SUCCESS', date: '1402/10/10', refId: 'TRX-987652' },
        { id: 1021, type: 'REFUND', amount: 1500000, user: 'سارا احمدی', status: 'FAILED', date: '1402/10/09', refId: 'TRX-987651' },
    ]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">امور مالی</h1>
                    <p className="text-gray-500 mt-1">مدیریت تراکنش‌ها و کیف پول‌ها</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 flex items-center gap-2 text-sm font-medium">
                        <Download className="w-4 h-4" /> خروجی اکسل
                    </button>
                    <button className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 flex items-center gap-2">
                        <Wallet className="w-4 h-4" /> تسویه حساب دستی
                    </button>
                </div>
            </div>

            {/* Financial Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-emerald-100 rounded-xl">
                            <Wallet className="w-6 h-6 text-emerald-600" />
                        </div>
                        <span className="text-xs font-medium text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded-full">
                            +۱۲٪ <TrendingUp className="w-3 h-3" />
                        </span>
                    </div>
                    <p className="text-gray-500 text-sm font-medium">درآمد کل پلتفرم</p>
                    <h3 className="text-2xl font-bold text-gray-800 mt-1">۱,۲۴۵,۰۰۰,۰۰۰ <span className="text-sm font-normal text-gray-400">تومان</span></h3>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-blue-100 rounded-xl">
                            <ArrowUpRight className="w-6 h-6 text-blue-600" />
                        </div>
                    </div>
                    <p className="text-gray-500 text-sm font-medium">موجودی در گردش (امانی)</p>
                    <h3 className="text-2xl font-bold text-gray-800 mt-1">۴۵۰,۰۰۰,۰۰۰ <span className="text-sm font-normal text-gray-400">تومان</span></h3>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-red-100 rounded-xl">
                            <ArrowDownLeft className="w-6 h-6 text-red-600" />
                        </div>
                        <span className="text-xs font-medium text-red-600 flex items-center gap-1 bg-red-50 px-2 py-1 rounded-full">
                            نیاز به اقدام
                        </span>
                    </div>
                    <p className="text-gray-500 text-sm font-medium">درخواست‌های تسویه</p>
                    <h3 className="text-2xl font-bold text-gray-800 mt-1">۱۲ <span className="text-sm font-normal text-gray-400">مورد</span></h3>
                </div>
            </div>

            {/* Transactions Table */}
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex items-center gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="شماره تراکنش یا نام کاربر..."
                            className="w-full pl-4 pr-10 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none"
                        />
                    </div>
                    <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600">
                        <Filter className="w-4 h-4" />
                    </button>
                </div>

                <table className="w-full text-sm text-right">
                    <thead className="bg-gray-50 text-gray-500 font-medium">
                        <tr>
                            <th className="px-6 py-4">شناسه</th>
                            <th className="px-6 py-4">نوع تراکنش</th>
                            <th className="px-6 py-4">کاربر</th>
                            <th className="px-6 py-4">مبلغ</th>
                            <th className="px-6 py-4">تاریخ</th>
                            <th className="px-6 py-4">وضعیت</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {transactions.map((trx) => (
                            <tr key={trx.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 font-mono text-gray-500">{trx.refId}</td>
                                <td className="px-6 py-4">
                                    {trx.type === 'DEPOSIT' && <span className="text-emerald-600 font-medium">افزایش اعتبار</span>}
                                    {trx.type === 'WITHDRAW' && <span className="text-red-600 font-medium">برداشت وجه</span>}
                                    {trx.type === 'PAYMENT' && <span className="text-blue-600 font-medium">پرداخت امن</span>}
                                    {trx.type === 'REFUND' && <span className="text-amber-600 font-medium">بازگشت وجه</span>}
                                </td>
                                <td className="px-6 py-4 font-medium text-gray-800">{trx.user}</td>
                                <td className="px-6 py-4 font-mono font-bold text-gray-800">
                                    {trx.amount.toLocaleString('fa-IR')} <span className="text-xs font-normal text-gray-400">تومان</span>
                                </td>
                                <td className="px-6 py-4 text-gray-600">{trx.date}</td>
                                <td className="px-6 py-4">
                                    {trx.status === 'SUCCESS' && <span className="bg-emerald-100 text-emerald-700 text-xs px-2 py-1 rounded-full">موفق</span>}
                                    {trx.status === 'PENDING' && <span className="bg-amber-100 text-amber-700 text-xs px-2 py-1 rounded-full">در انتظار</span>}
                                    {trx.status === 'FAILED' && <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full">ناموفق</span>}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
