'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import { useAuth } from '@/context/AuthContext';
import { get } from '@/lib/api';
import AnimatedLamp from '@/components/ui/AnimatedLamp';

interface Stats {
    projectsCount: number;
    contractorsCount: number;
}

export default function HomePage() {
    const { isAuthenticated, isContractor } = useAuth();
    const fetcher = (url: string) => get<Stats>(url);
    const { data: stats } = useSWR<Stats>('/stats', fetcher, {
        fallbackData: { projectsCount: 0, contractorsCount: 0 },
        revalidateOnFocus: false
    });

    return (
        <div className="bg-white">
            {/* Styles */}
            {/* Hero Section */}
            <section className="bg-gradient-to-b from-gray-50 to-white py-16 lg:py-24">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        {/* Text Content */}
                        <div className="text-right">
                            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
                                از کجا می‌خواهید برق‌کار
                                <br />
                                <span className="text-green-500">پیدا کنید؟</span>
                            </h1>
                            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                                یافتن برق‌کار مجرب برای پروژه‌های شما در هر اندازه، هر زمان، با
                                <br />
                                بهترین قیمت تنها در پلتفرم متخصصین برق
                            </p>
                            <div className="flex flex-wrap gap-4">
                                {!isContractor && (
                                    <Link
                                        href={isAuthenticated ? '/projects/new' : '/login'}
                                        className="inline-flex items-center px-8 py-3 bg-green-500 hover:bg-green-600 text-white rounded-full font-medium transition-all hover:shadow-xl"
                                    >
                                        ثبت پروژه
                                    </Link>
                                )}
                                <Link
                                    href="/projects"
                                    className="inline-flex items-center px-8 py-3 border-2 border-green-500 text-green-600 hover:bg-green-50 rounded-full font-medium transition-all"
                                >
                                    دریافت پروژه
                                </Link>
                            </div>
                        </div>

                        {/* Light Bulb */}
                        <div className="flex justify-center -mt-20 lg:-mt-32">
                            <AnimatedLamp />
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4">
                    <h2 className="text-3xl md:text-4xl font-bold text-green-600 text-center mb-16">
                        کار با بهترین شخص جهت تیم شما
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
                        {/* Card 1 - Contractors */}
                        <Link
                            href="/contractors"
                            className="group bg-white border-2 border-gray-200 rounded-2xl p-8 text-center hover:border-green-500 hover:shadow-2xl transition-all duration-300"
                        >
                            <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-2xl flex items-center justify-center group-hover:bg-green-50 transition-colors">
                                <svg
                                    className="w-10 h-10 text-gray-600 group-hover:text-green-600"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                                    />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-green-600">
                                لیست برق‌کاران
                            </h3>
                            <p className="text-gray-500">تا {stats?.contractorsCount.toLocaleString('fa-IR')} نفر</p>
                        </Link>

                        {/* Card 2 - Projects */}
                        <Link
                            href="/projects"
                            className="group bg-white border-2 border-gray-200 rounded-2xl p-8 text-center hover:border-green-500 hover:shadow-2xl transition-all duration-300"
                        >
                            <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-2xl flex items-center justify-center group-hover:bg-green-50 transition-colors">
                                <svg
                                    className="w-10 h-10 text-gray-600 group-hover:text-green-600"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z"
                                    />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-green-600">
                                کارها و پروژه‌ها
                            </h3>
                            <p className="text-gray-500">تا {stats?.projectsCount.toLocaleString('fa-IR')} پروژه</p>
                        </Link>
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="py-20 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4">
                    <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">چگونه کار می‌کند؟</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                            </div>
                            <h3 className="text-lg font-bold mb-2">۱. ثبت پروژه</h3>
                            <p className="text-gray-600 text-sm">پروژه خود را با جزئیات کامل ثبت کنید</p>
                        </div>
                        <div className="text-center">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            </div>
                            <h3 className="text-lg font-bold mb-2">۲. دریافت پیشنهاد</h3>
                            <p className="text-gray-600 text-sm">پیشنهادات برق‌کاران را دریافت کنید</p>
                        </div>
                        <div className="text-center">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            </div>
                            <h3 className="text-lg font-bold mb-2">۳. انتخاب و شروع</h3>
                            <p className="text-gray-600 text-sm">بهترین پیمانکار را انتخاب کنید</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
