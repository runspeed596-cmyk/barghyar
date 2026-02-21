'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useNotifications } from '@/context/NotificationContext';
import { useAuth } from '@/context/AuthContext';

export default function Header() {
    const { isAuthenticated, user, logout, isClient, isContractor } = useAuth();
    const {
        notifications,
        unreadNotificationCount,
        unreadMessageCount,
        refreshCounts,
        markAllAsRead
    } = useNotifications();

    const pathname = usePathname();
    const router = useRouter();
    const [showSubcategories, setShowSubcategories] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [showNotifications, setShowNotifications] = useState(false);

    // Refresh counts when pathname changes (debounced to prevent excessive API calls)
    useEffect(() => {
        // Use a debounce to avoid calling refreshCounts on every rapid navigation
        const timeoutId = setTimeout(() => {
            refreshCounts();
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [pathname, refreshCounts]);

    const subcategories = [
        { name: 'سیم‌کشی ساختمان', value: 'WIRING' },
        { name: 'نصب تابلو برق', value: 'PANEL_INSTALLATION' },
        { name: 'برق صنعتی', value: 'INDUSTRIAL' },
        { name: 'روشنایی و نورپردازی', value: 'LIGHTING' },
        { name: 'سیستم‌های اعلام حریق', value: 'FIRE_ALARM' },
        { name: 'دوربین مداربسته', value: 'CCTV' },
        { name: 'اینترکام و درب‌بازکن', value: 'INTERCOM' },
        { name: 'برق آسانسور', value: 'ELEVATOR' },
        { name: 'UPS و برق اضطراری', value: 'UPS_BACKUP' },
        { name: 'سیستم‌های هوشمند', value: 'SMART_HOME' },
        { name: 'نصب کولر و اسپلیت', value: 'HVAC_ELECTRICAL' },
        { name: 'تعمیر لوازم خانگی', value: 'APPLIANCE_REPAIR' },
        { name: 'برق خودرو', value: 'AUTOMOTIVE' },
        { name: 'انرژی خورشیدی', value: 'SOLAR' },
        { name: 'ارتینگ و صاعقه‌گیر', value: 'GROUNDING' },
        { name: 'طراحی نقشه برق', value: 'DESIGN' },
        { name: 'بازرسی و تست برق', value: 'INSPECTION' },
        { name: 'برق موتورخانه', value: 'ENGINE_ROOM' },
        { name: 'تعمیر و نگهداری', value: 'MAINTENANCE' },
        { name: 'PLC و اتوماسیون', value: 'AUTOMATION' },
    ];

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/projects?search=${encodeURIComponent(searchQuery)}`);
        }
    };

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    const handleNotificationClick = async (notification: any) => {
        // Navigate based on notification type
        if (notification.actionUrl) {
            router.push(notification.actionUrl);
        } else if (notification.relatedConversationId) {
            router.push('/messages');
        } else if (notification.relatedProjectId) {
            router.push(`/projects/${notification.relatedProjectId}`);
        }
        setShowNotifications(false);
    };

    // Check if profile needs completion
    const needsProfileCompletion = isAuthenticated && isContractor && user && !user.isProfileComplete;

    return (
        <>
            <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex items-center justify-between h-16">
                        {/* Right Side - Logo */}
                        <Link href="/" className="flex items-center gap-2">
                            <div className="flex flex-col items-center">
                                <div className="w-10 h-10 flex items-center justify-center">
                                    <Image
                                        src="/images/AZ.png"
                                        alt="AZ Logo"
                                        width={40}
                                        height={40}
                                        className="object-contain"
                                    />
                                </div>
                                <span className="text-[10px] font-bold text-gray-900 leading-none">AZ220</span>
                            </div>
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
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                {showSubcategories && (
                                    <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 max-h-96 overflow-y-auto">
                                        {subcategories.map((cat, i) => (
                                            <Link
                                                key={i}
                                                href={`/projects?specialty=${cat.value}`}
                                                className="block px-4 py-2 text-gray-700 hover:bg-green-50 hover:text-green-600 text-sm"
                                            >
                                                {cat.name}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <Link
                                href="/projects"
                                className={`transition-colors ${pathname === '/projects' || pathname?.startsWith('/projects/')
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

                            <Link
                                href="/blog"
                                className={`transition-colors ${pathname?.startsWith('/blog')
                                    ? 'text-green-600 font-medium'
                                    : 'text-gray-700 hover:text-green-600'
                                    }`}
                            >
                                بلاگ
                            </Link>
                        </nav>

                        {/* Left Side - Search & User Menu */}
                        <div className="flex items-center gap-4">
                            {/* Search */}
                            <form
                                onSubmit={handleSearch}
                                className="hidden lg:flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2"
                            >
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="جستجو..."
                                    className="bg-transparent border-none outline-none w-28 text-sm"
                                />
                                <button type="submit" className="text-gray-500 hover:text-green-600">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                        />
                                    </svg>
                                </button>
                            </form>

                            {/* User Menu */}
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

                                    {/* Messages Icon with Badge */}
                                    <Link
                                        href="/messages"
                                        className={`relative p-2 rounded-full transition-colors ${pathname === '/messages' ? 'text-green-600 bg-green-50' : 'text-gray-600 hover:text-green-600 hover:bg-gray-100'}`}
                                    >
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                                        </svg>
                                        {unreadMessageCount > 0 && (
                                            <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-medium animate-pulse">
                                                {unreadMessageCount > 9 ? '9+' : unreadMessageCount}
                                            </span>
                                        )}
                                    </Link>

                                    <div className="relative">
                                        <button
                                            onClick={() => {
                                                if (!showNotifications) {
                                                    markAllAsRead();
                                                }
                                                setShowNotifications(!showNotifications);
                                            }}
                                            onBlur={() => setTimeout(() => setShowNotifications(false), 200)}
                                            className="relative p-2 text-gray-600 hover:text-green-600 hover:bg-gray-100 rounded-full transition-colors"
                                        >
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                            </svg>
                                            {unreadNotificationCount > 0 && (
                                                <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-medium animate-pulse">
                                                    {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                                                </span>
                                            )}
                                        </button>
                                        {showNotifications && (
                                            <div className="absolute top-full left-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 max-h-96 overflow-y-auto">
                                                <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
                                                    <h3 className="font-bold text-gray-900">اعلان‌ها</h3>
                                                    {unreadNotificationCount > 0 && (
                                                        <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                                                            {unreadNotificationCount} خوانده نشده
                                                        </span>
                                                    )}
                                                </div>
                                                {notifications.length === 0 ? (
                                                    <p className="text-gray-500 text-center py-8 text-sm">اعلانی وجود ندارد</p>
                                                ) : (
                                                    notifications.map((n, i) => (
                                                        <div
                                                            key={n.id || i}
                                                            onClick={() => handleNotificationClick(n)}
                                                            className={`px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-0 ${!n.isRead ? 'bg-green-50/50' : ''}`}
                                                        >
                                                            <div className="flex items-start gap-2">
                                                                <span className="text-lg shrink-0">
                                                                    {n.type === 'PROPOSAL' ? <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> : n.type === 'PROPOSAL_ACCEPTED' ? <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> : n.type === 'MESSAGE' ? <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg> : <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>}
                                                                </span>
                                                                <div className="flex-1 min-w-0">
                                                                    {n.title && <p className="font-medium text-gray-900 text-sm truncate">{n.title}</p>}
                                                                    <p className="text-sm text-gray-600 line-clamp-3 whitespace-pre-wrap">{n.message}</p>
                                                                    <p className="text-xs text-gray-400 mt-1">{n.createdAt ? new Date(n.createdAt).toLocaleDateString('fa-IR') : 'اخیراً'}</p>
                                                                </div>
                                                                {!n.isRead && <span className="w-2 h-2 bg-green-500 rounded-full shrink-0 mt-1.5"></span>}
                                                            </div>
                                                        </div>
                                                    ))
                                                )}
                                                <Link href="/notifications" className="block text-center text-green-600 text-sm py-2 border-t border-gray-100 hover:bg-gray-50">
                                                    مشاهده همه
                                                </Link>
                                            </div>
                                        )}
                                    </div>

                                    {/* User Profile Dropdown */}
                                    <div className="relative">
                                        <button
                                            onClick={() => setShowUserMenu(!showUserMenu)}
                                            onBlur={() => setTimeout(() => setShowUserMenu(false), 200)}
                                            className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 rounded-full px-3 py-2 transition-colors"
                                        >
                                            <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white text-sm font-bold overflow-hidden">
                                                {(user as any)?.profileImage ? (
                                                    <img
                                                        src={(user as any).profileImage.startsWith('http')
                                                            ? (user as any).profileImage
                                                            : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/${(user as any).profileImage}`}
                                                        alt=""
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    user?.fullName?.[0] || user?.username?.[0] || '؟'
                                                )}
                                            </div>
                                            <span className="hidden sm:block text-sm text-gray-700 max-w-24 truncate">
                                                {user?.fullName || user?.username}
                                            </span>
                                            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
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
                                                    href="/complete-profile"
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
                                                    onClick={handleLogout}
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
                                    <Link href="/login" className="text-gray-700 hover:text-green-600 transition-colors hidden sm:block">
                                        ورود / عضویت
                                    </Link>
                                    <Link
                                        href={isAuthenticated ? '/projects/new' : '/login'}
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
                            <span className="flex items-center gap-1"><svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg> برای استفاده از تمام امکانات و نمایش در لیست برق‌کاران، لطفاً پروفایل خود را تکمیل کنید</span>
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
        </>
    );
}
