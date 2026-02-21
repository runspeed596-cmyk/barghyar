'use client';

import React from 'react';
import Link from 'next/link';

const sections = [
    {
        title: 'صفحات اصلی',
        icon: (
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
        ),
        links: [
            { label: 'صفحه اصلی', href: '/' },
            { label: 'پروژه‌ها', href: '/projects' },
            { label: 'پیمانکاران', href: '/contractors' },
            { label: 'بلاگ', href: '/blog' },
        ]
    },
    {
        title: 'حساب کاربری',
        icon: (
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
        ),
        links: [
            { label: 'ورود', href: '/login' },
            { label: 'داشبورد', href: '/dashboard' },
            { label: 'پیام‌ها', href: '/messages' },
            { label: 'اعلانات', href: '/notifications' },
            { label: 'تکمیل پروفایل', href: '/complete-profile' },
        ]
    },
    {
        title: 'پروژه‌ها',
        icon: (
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
        ),
        links: [
            { label: 'لیست پروژه‌ها', href: '/projects' },
            { label: 'ثبت پروژه جدید', href: '/projects/new' },
            { label: 'پروژه‌های من', href: '/projects/my' },
        ]
    },
    {
        title: 'اطلاعات و پشتیبانی',
        icon: (
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        ),
        links: [
            { label: 'درباره ما', href: '/about' },
            { label: 'راهنما', href: '/help' },
            { label: 'نقشه سایت', href: '/sitemap-page' },
            { label: 'حریم خصوصی', href: '/privacy' },
            { label: 'شرایط استفاده', href: '/terms' },
        ]
    },
];

export default function SitemapPage() {
    return (
        <div className="min-h-screen bg-white" dir="rtl">
            <div className="max-w-4xl mx-auto px-4 py-12">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold text-gray-900 mb-3">نقشه سایت</h1>
                    <p className="text-gray-600">دسترسی سریع به تمامی بخش‌های سایت AZ220</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {sections.map((section) => (
                        <div key={section.title} className="border border-gray-200 rounded-xl p-6 hover:border-green-300 transition-colors">
                            <div className="flex items-center gap-2 mb-4">
                                {section.icon}
                                <h2 className="font-bold text-gray-900">{section.title}</h2>
                            </div>
                            <ul className="space-y-2">
                                {section.links.map((link) => (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            className="flex items-center gap-2 text-gray-600 hover:text-green-600 transition-colors text-sm py-1"
                                        >
                                            <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="text-center mt-8">
                    <Link href="/" className="text-green-600 hover:text-green-700 font-medium">
                        بازگشت به صفحه اصلی
                    </Link>
                </div>
            </div>
        </div>
    );
}
