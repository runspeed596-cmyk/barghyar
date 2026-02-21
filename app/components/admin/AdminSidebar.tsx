'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    Briefcase,
    Wallet,
    Settings,
    LogOut,
    Shield,
    FileText,
    Bell,
    MessageSquare,
    Activity
} from 'lucide-react';

const menuItems = [
    { name: 'داشبورد', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'کاربران', href: '/admin/users', icon: Users },
    { name: 'پروژه‌ها', href: '/admin/projects', icon: Briefcase },
    { name: 'امور مالی', href: '/admin/financials', icon: Wallet },
    { name: 'اعلان‌ها', href: '/admin/notifications', icon: Bell },
    { name: 'گفتگوها', href: '/admin/chats', icon: MessageSquare },
    { name: 'محتوا', href: '/admin/content', icon: FileText },
    { name: 'تنظیمات', href: '/admin/settings', icon: Settings },
];

export default function AdminSidebar() {
    const pathname = usePathname();

    return (
        <aside className="w-64 bg-slate-900 text-white min-h-screen flex flex-col fixed right-0 top-0 h-full z-50">
            <div className="p-6 border-b border-slate-800 flex items-center gap-3">
                <div className="bg-emerald-500 p-2 rounded-lg">
                    <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="font-bold text-lg">پنل مدیریت</h1>
                    <p className="text-xs text-slate-400">Super Admin</p>
                </div>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive
                                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                }`}
                        >
                            <Icon className="w-5 h-5" />
                            <span className="font-medium">{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-slate-800">
                <button
                    onClick={() => {
                        localStorage.removeItem('token');
                        localStorage.removeItem('user');
                        window.location.href = '/login';
                    }}
                    className="flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-900/20 hover:text-red-300 rounded-xl w-full transition-colors"
                >
                    <LogOut className="w-5 h-5" />
                    <span>خروج</span>
                </button>
            </div>
        </aside>
    );
}
