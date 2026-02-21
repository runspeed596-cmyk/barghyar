'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

import { useNotifications } from '@/context/NotificationContext';
import { useAuth } from '@/context/AuthContext';

export default function Footer() {
    const { unreadMessageCount } = useNotifications();
    const { isAuthenticated } = useAuth();
    return (
        <footer className="mt-auto pt-8 pb-24 md:pb-8 px-4">
            <div className="max-w-[1400px] mx-auto bg-gradient-to-r from-green-400 to-green-600 text-white rounded-[32px] px-8 md:px-12 py-12 shadow-xl">


                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                    {/* Column 1 - About Us */}
                    <div>
                        <h4 className="font-bold mb-4">درباره ما</h4>
                        <ul className="space-y-2 text-green-100 text-sm">
                            <li><Link href="/about" className="hover:text-white transition-colors">درباره</Link></li>
                            <li><Link href="/sitemap-page" className="hover:text-white transition-colors">نقشه سایت</Link></li>
                            <li><Link href="/help" className="hover:text-white transition-colors">راهنما</Link></li>
                        </ul>
                    </div>

                    {/* Column 2 - Contact Us */}
                    <div>
                        <h4 className="font-bold mb-4">ارتباط با ما</h4>
                        <ul className="space-y-2 text-green-100 text-sm">
                            <li>
                                <Link href="/support" className="hover:text-white transition-colors">
                                    تماس و پشتیبانی
                                </Link>
                            </li>
                            <li>
                                <Link href="/feedback" className="hover:text-white transition-colors">
                                    انتقاد، شکایت و پیشنهادات
                                </Link>
                            </li>
                        </ul>
                        {/* Enamad Trust Badge */}
                        <div className="mt-4">
                            <Image
                                src="/images/enamad.png"
                                alt="نماد اعتماد الکترونیکی"
                                width={80}
                                height={80}
                                className="rounded-lg bg-white p-1 object-contain"
                            />
                        </div>
                    </div>

                    {/* Column 3 - Logo & Info */}
                    <div>
                        <div className="flex flex-col items-start gap-4">
                            <div className="flex items-center gap-3">
                                <div className="bg-white p-2 rounded-lg flex flex-col items-center">
                                    <Image
                                        src="/images/AZ.png"
                                        alt="AZ Logo"
                                        width={48}
                                        height={48}
                                        className="object-contain"
                                    />
                                    <span className="text-[10px] font-bold text-gray-900 leading-none mt-1">AZ220</span>
                                </div>
                            </div>

                            <p className="text-sm font-medium">7 روز هفته، 24 ساعت پاسخگوی شما هستیم.</p>

                            <div className="space-y-3 mt-2 text-sm text-green-100 border-t border-green-500/30 pt-4 w-full">
                                <div className="flex items-center gap-2">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                    <span>شماره تماس:</span>
                                    <span className="font-bold text-white">۰۲۱-۲۲۰</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                                    <span>پشتیبانی:</span>
                                    <Link href="/support" className="hover:text-white transition-colors font-bold">پشتیبانی سایت</Link>
                                </div>
                                <div className="flex items-center gap-2">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                    <span>ایمیل:</span>
                                    <a href="mailto:info@220.ir" className="hover:text-white transition-colors font-bold">info@220.ir</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>



                {/* Copyright */}
                <div className="border-t border-green-500 pt-6 text-center text-green-100 text-sm">
                    © ۱۴۰۴ AZ220 - تمامی حقوق محفوظ است
                </div>
            </div>

            {/* Mobile Bottom Navigation - Fixed */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 px-6 py-3 shadow-lg flex justify-between items-center text-xs font-medium text-gray-500">
                <Link href="/" className="flex flex-col items-center gap-1 hover:text-green-600">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                    <span>خانه</span>
                </Link>
                <Link href="/projects" className="flex flex-col items-center gap-1 hover:text-green-600">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                    <span>پروژه‌ها</span>
                </Link>
                <Link href="/messages" className="flex flex-col items-center gap-1 hover:text-green-600 text-green-600 relative">
                    <span className="relative">
                        <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                        {unreadMessageCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold animate-pulse">
                                {unreadMessageCount > 9 ? '9+' : unreadMessageCount}
                            </span>
                        )}
                    </span>
                    <span>پیام‌ها</span>
                </Link>
                <Link href="/dashboard" className="flex flex-col items-center gap-1 hover:text-green-600">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    <span>حساب کاربری</span>
                </Link>
            </div>
        </footer>
    );
}
