'use client';

import { MessageSquare, User, Search, Filter, Clock, CheckCircle, AlertCircle, MoreHorizontal } from 'lucide-react';

export default function AdminSupportPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">پشتیبانی و تیکت‌ها</h1>
                    <p className="text-gray-500 mt-1">مدیریت درخواست‌های پشتیبانی کاربران</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 flex items-center gap-2 text-sm font-medium">
                        <Filter className="w-4 h-4" /> فیلترها
                    </button>
                    <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 border border-red-100">
                        <AlertCircle className="w-4 h-4" />
                        ۵ تیکت فوری
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Statistics */}
                <div className="lg:col-span-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-xs font-medium">کل تیکت‌ها</p>
                            <h3 className="text-xl font-bold text-gray-800 mt-1">۱,۲۸۴</h3>
                        </div>
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><MessageSquare className="w-5 h-5" /></div>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-xs font-medium">در انتظار پاسخ</p>
                            <h3 className="text-xl font-bold text-amber-600 mt-1">۱۲</h3>
                        </div>
                        <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Clock className="w-5 h-5" /></div>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-xs font-medium">بسته شده</p>
                            <h3 className="text-xl font-bold text-emerald-600 mt-1">۱,۲۷۲</h3>
                        </div>
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><CheckCircle className="w-5 h-5" /></div>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-xs font-medium">رضایت کاربران</p>
                            <h3 className="text-xl font-bold text-purple-600 mt-1">۹۸٪</h3>
                        </div>
                        <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><User className="w-5 h-5" /></div>
                    </div>
                </div>

                {/* Ticket List */}
                <div className="lg:col-span-4 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-gray-100 flex items-center gap-4">
                        <Search className="w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="جستجو در موضوع تیکت یا نام کاربر..."
                            className="flex-1 bg-transparent border-none outline-none text-sm"
                        />
                    </div>
                    <table className="w-full text-sm text-right">
                        <thead className="bg-gray-50 text-gray-500 font-medium">
                            <tr>
                                <th className="px-6 py-4">موضوع</th>
                                <th className="px-6 py-4">کاربر</th>
                                <th className="px-6 py-4">دپارتمان</th>
                                <th className="px-6 py-4">آخرین بروزرسانی</th>
                                <th className="px-6 py-4">اولویت</th>
                                <th className="px-6 py-4">وضعیت</th>
                                <th className="px-6 py-4"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <tr key={i} className="hover:bg-gray-50 transition-colors cursor-pointer">
                                    <td className="px-6 py-4 font-bold text-gray-800">
                                        مشکل در پرداخت مرحله دوم پروژه
                                        <div className="text-xs text-gray-400 font-normal mt-1">شناسه: #T-{1000 + i}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 bg-slate-200 rounded-full flex items-center justify-center text-xs text-slate-600">A</div>
                                            <span className="text-gray-700">علی حسینی</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">امور مالی</td>
                                    <td className="px-6 py-4 text-gray-500 text-xs">۱۰ دقیقه پیش</td>
                                    <td className="px-6 py-4">
                                        <span className={`text-xs px-2 py-1 rounded-full ${i === 1 ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
                                            {i === 1 ? 'فوری' : 'عادی'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="bg-amber-100 text-amber-700 text-xs px-2 py-1 rounded-full">در انتظار پاسخ</span>
                                    </td>
                                    <td className="px-6 py-4 text-left">
                                        <button className="text-gray-400 hover:text-gray-600"><MoreHorizontal className="w-5 h-5" /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
