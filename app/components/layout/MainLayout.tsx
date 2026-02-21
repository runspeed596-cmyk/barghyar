'use client';

import React, { useState, ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

interface MainLayoutProps {
    children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
    const { isAuthenticated, user, logout, isClient } = useAuth();
    const pathname = usePathname();
    const [showSubcategories, setShowSubcategories] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);

    const subcategories = [
        { name: 'نصب تأسیسات برقی', value: 'ELECTRICAL_INSTALLATION' },
        { name: 'طراحی سیستم برق', value: 'ELECTRICAL_DESIGN' },
        { name: 'تعمیرات و نگهداری', value: 'REPAIR_MAINTENANCE' },
        { name: 'مشاوره فنی', value: 'CONSULTING' },
        { name: 'سیستم‌های روشنایی', value: 'LIGHTING_SYSTEMS' },
        { name: 'تابلوها و زیرساخت', value: 'ELECTRICAL_PANELS' },
    ];

    // Check if profile needs completion
    const needsProfileCompletion = isAuthenticated && user && !user.isProfileComplete;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col" dir="rtl">
            {/* Header */}
            <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex items-center justify-between h-16">
                        {/* Right Side - Logo */}
                        <Link href="/" className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                            <span className="font-bold text-lg text-gray-900 hidden sm:block">AZ220</span>
                        </Link>

                        {/* Center - Navigation */}
                        <nav className="hidden md:flex items-center gap-6">
                            {/* Subcategories Dropdown */}
                            <div className="relative">
                                <button
                                    onClick={() => setShowSubcategories(!showSubcategories)}
                                    onBlur={() => setTimeout(() => setShowSubcategories(false), 200)}
                                    className="flex items-center gap-1 text-gray-700 hover:text-green-600 transition-colors"
                                >
                                    زیرشاخه‌ها
                                    <svg
                                        className={`w-4 h-4 transition-transform ${showSubcategories ? 'rotate-180' : ''}`}
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M19 9l-7 7-7-7"
                                        />
                                    </svg>
                                </button>
                                {showSubcategories && (
                                    <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                                        {subcategories.map((cat, i) => (
                                            <Link
                                                key={i}
                                                href={`/projects?category=${cat.value}`}
                                                className="block px-4 py-2 text-gray-700 hover:bg-green-50 hover:text-green-600"
                                            >
                                                {cat.name}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <Link
                                href="/projects"
                                className={`transition-colors ${pathname === '/projects'
                                    ? 'text-green-600 font-medium'
                                    : 'text-gray-700 hover:text-green-600'
                                    }`}
                            >
                                پروژه‌ها
                            </Link>

                            <Link
                                href="/contractors"
                                className={`transition-colors ${pathname === '/contractors'
                                    ? 'text-green-600 font-medium'
                                    : 'text-gray-700 hover:text-green-600'
                                    }`}
                            >
                                برق‌کاران
                            </Link>
                        </nav>

                        {/* Left Side - User Menu */}
                        <div className="flex items-center gap-4">
                            {isAuthenticated ? (
                                <>
                                    {/* Dashboard Link */}
                                    <Link
                                        href="/dashboard"
                                        className={`hidden sm:block transition-colors ${pathname === '/dashboard'
                                            ? 'text-green-600 font-medium'
                                            : 'text-gray-700 hover:text-green-600'
                                            }`}
                                    >
                                        داشبورد
                                    </Link>

                                    {/* User Profile Dropdown */}
                                    <div className="relative">
                                        <button
                                            onClick={() => setShowUserMenu(!showUserMenu)}
                                            onBlur={() => setTimeout(() => setShowUserMenu(false), 200)}
                                            className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 rounded-full px-3 py-2 transition-colors"
                                        >
                                            <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                                {user?.fullName?.[0] || user?.username?.[0] || '؟'}
                                            </div>
                                            <span className="hidden sm:block text-sm text-gray-700">
                                                {user?.fullName || user?.username}
                                            </span>
                                            <svg
                                                className="w-4 h-4 text-gray-500"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M19 9l-7 7-7-7"
                                                />
                                            </svg>
                                        </button>
                                        {showUserMenu && (
                                            <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                                                <Link
                                                    href="/dashboard"
                                                    className="block px-4 py-2 text-gray-700 hover:bg-green-50 hover:text-green-600"
                                                >
                                                    <span className="flex items-center gap-2"><svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg> داشبورد</span>
                                                </Link>
                                                <Link
                                                    href="/profile"
                                                    className="block px-4 py-2 text-gray-700 hover:bg-green-50 hover:text-green-600"
                                                >
                                                    <span className="flex items-center gap-2"><svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg> پروفایل</span>
                                                </Link>
                                                {isClient && (
                                                    <Link
                                                        href="/projects/new"
                                                        className="block px-4 py-2 text-gray-700 hover:bg-green-50 hover:text-green-600"
                                                    >
                                                        <span className="flex items-center gap-2"><svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg> ثبت پروژه</span>
                                                    </Link>
                                                )}
                                                <hr className="my-2" />
                                                <button
                                                    onClick={logout}
                                                    className="block w-full text-right px-4 py-2 text-red-600 hover:bg-red-50"
                                                >
                                                    <span className="flex items-center gap-2"><svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg> خروج</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <>
                                    <Link href="/login" className="text-gray-700 hover:text-green-600 transition-colors">
                                        ورود / عضویت
                                    </Link>
                                    <Link
                                        href="/login"
                                        className="bg-green-500 hover:bg-green-600 text-white px-5 py-2 rounded-lg font-medium transition-all hover:shadow-lg text-sm"
                                    >
                                        ثبت پروژه
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Profile Completion Banner */}
            {needsProfileCompletion && (
                <div className="bg-yellow-50 border-b border-yellow-200 py-3 px-4">
                    <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                        <p className="text-yellow-800 text-sm">
                            <span className="flex items-center gap-1"><svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg> برای استفاده از تمام امکانات، لطفاً پروفایل خود را تکمیل کنید</span>
                        </p>
                        <Link
                            href="/complete-profile"
                            className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium transition-colors shrink-0"
                        >
                            تکمیل پروفایل
                        </Link>
                    </div>
                </div>
            )}

            {/* Main Content with Animation */}
            <main className="flex-1 animate-fadeIn">{children}</main>

            {/* Footer */}
            <footer className="bg-green-600 text-white py-12 mt-auto">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                        {/* Column 1 */}
                        <div>
                            <h4 className="font-bold mb-4">درباره ما</h4>
                            <ul className="space-y-2 text-green-100 text-sm">
                                <li>
                                    <a href="#" className="hover:text-white transition-colors">
                                        نقشه سایت
                                    </a>
                                </li>
                                <li>
                                    <a href="#" className="hover:text-white transition-colors">
                                        شرایط استفاده
                                    </a>
                                </li>
                                <li>
                                    <a href="#" className="hover:text-white transition-colors">
                                        حریم خصوصی
                                    </a>
                                </li>
                            </ul>
                        </div>
                        {/* Column 2 */}
                        <div>
                            <h4 className="font-bold mb-4">ارتباط با ما</h4>
                            <ul className="space-y-2 text-green-100 text-sm">
                                <li>
                                    <a href="#" className="hover:text-white transition-colors">
                                        پشتیبانی
                                    </a>
                                </li>
                                <li>
                                    <a href="#" className="hover:text-white transition-colors">
                                        انتقادات
                                    </a>
                                </li>
                            </ul>
                        </div>
                        {/* Column 3 */}
                        <div>
                            <h4 className="font-bold mb-4">لینک‌های مفید</h4>
                            <ul className="space-y-2 text-green-100 text-sm">
                                <li>
                                    <Link href="/projects" className="hover:text-white transition-colors">
                                        پروژه‌ها
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/contractors" className="hover:text-white transition-colors">
                                        برق‌کاران
                                    </Link>
                                </li>
                            </ul>
                        </div>
                        {/* Column 4 - Logo */}
                        <div className="flex justify-center md:justify-end">
                            <div className="flex items-center gap-2">
                                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                </div>
                                <span className="font-bold text-lg">AZ220</span>
                            </div>
                        </div>
                    </div>

                    {/* Copyright */}
                    <div className="border-t border-green-500 pt-6 text-center text-green-100 text-sm">
                        © ۱۴۰۴ AZ220 - تمامی حقوق محفوظ است
                    </div>
                </div>
            </footer>

            {/* Styles */}
            <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
        </div>
    );
}
