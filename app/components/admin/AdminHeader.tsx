'use client';

import { Bell, Search, User } from 'lucide-react';

export default function AdminHeader() {
    return (
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-40 mr-64">
            <div className="flex items-center gap-4 flex-1">
                <div className="relative w-96">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="جستجو در کل سیستم..."
                        className="w-full pl-4 pr-10 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                    />
                </div>
            </div>

            <div className="flex items-center gap-6">
                <button className="relative text-gray-500 hover:text-gray-700 transition-colors">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white translate-x-1/2 -translate-y-1/2"></span>
                </button>

                <div className="flex items-center gap-3 pl-2 border-l border-gray-200">
                    <div className="text-left hidden sm:block">
                        <p className="text-sm font-semibold text-gray-900">مدیر سیستم</p>
                        <p className="text-xs text-gray-500">admin@example.com</p>
                    </div>
                    <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                        <User className="w-6 h-6 text-emerald-600" />
                    </div>
                </div>
            </div>
        </header>
    );
}
