'use client';

import React from 'react';
import Link from 'next/link';

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-white" dir="rtl">
            <div className="max-w-4xl mx-auto px-4 py-12">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">درباره AZ220</h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        پلتفرم تخصصی برق و الکتریک ایران - اتصال کارفرمایان و پیمانکاران حرفه‌ای
                    </p>
                </div>

                {/* Mission Section */}
                <div className="bg-green-50 border border-green-200 rounded-2xl p-8 mb-8">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        </div>
                        <h2 className="text-xl font-bold text-gray-900">ماموریت ما</h2>
                    </div>
                    <p className="text-gray-700 leading-relaxed">
                        AZ220 با هدف ایجاد بستری امن و حرفه‌ای برای اتصال کارفرمایان به بهترین متخصصان برق و الکتریک تاسیس شده است.
                        ما معتقدیم هر پروژه برقی باید با کیفیت بالا، قیمت منصفانه و شفافیت کامل انجام شود.
                    </p>
                </div>

                {/* Values Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <div className="border border-gray-200 rounded-xl p-6 text-center hover:border-green-300 hover:shadow-md transition-all">
                        <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                        </div>
                        <h3 className="font-bold text-gray-900 mb-2">امنیت و اعتماد</h3>
                        <p className="text-sm text-gray-600">تمام تراکنش‌ها با سیستم امانی محافظت شده و اطلاعات شما کاملاً امن است.</p>
                    </div>
                    <div className="border border-gray-200 rounded-xl p-6 text-center hover:border-green-300 hover:shadow-md transition-all">
                        <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                        </div>
                        <h3 className="font-bold text-gray-900 mb-2">متخصصان حرفه‌ای</h3>
                        <p className="text-sm text-gray-600">شبکه‌ای از بهترین متخصصان برق و الکتریک با سابقه کار تایید شده.</p>
                    </div>
                    <div className="border border-gray-200 rounded-xl p-6 text-center hover:border-green-300 hover:shadow-md transition-all">
                        <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <h3 className="font-bold text-gray-900 mb-2">قیمت‌گذاری شفاف</h3>
                        <p className="text-sm text-gray-600">سیستم پیشنهاد رقابتی و پرداخت امن برای رضایت هر دو طرف.</p>
                    </div>
                </div>

                {/* How It Works */}
                <div className="mb-12">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">چگونه کار می‌کنیم؟</h2>
                    <div className="space-y-4">
                        {[
                            { step: '۱', title: 'ثبت پروژه', desc: 'کارفرما پروژه خود را با جزئیات کامل ثبت می‌کند.' },
                            { step: '۲', title: 'دریافت پیشنهاد', desc: 'پیمانکاران متخصص پیشنهادات خود را ارسال می‌کنند.' },
                            { step: '۳', title: 'انتخاب و شروع', desc: 'کارفرما بهترین پیشنهاد را انتخاب و پروژه شروع می‌شود.' },
                            { step: '۴', title: 'تکمیل و پرداخت', desc: 'پس از تکمیل پروژه و تایید کارفرما، پرداخت انجام می‌شود.' },
                        ].map(({ step, title, desc }) => (
                            <div key={step} className="flex items-start gap-4 p-4 border border-gray-200 rounded-xl">
                                <div className="w-8 h-8 bg-green-500 text-white rounded-lg flex items-center justify-center font-bold text-sm shrink-0">{step}</div>
                                <div>
                                    <h3 className="font-bold text-gray-900">{title}</h3>
                                    <p className="text-sm text-gray-600">{desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Contact */}
                <div className="bg-gray-50 rounded-2xl p-8 text-center">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">تماس با ما</h2>
                    <p className="text-gray-600 mb-6">برای هرگونه سوال یا پیشنهاد با ما در تماس باشید.</p>
                    <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-700">
                        <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                            <span>info@220.ir</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                            <span>۰۲۱-۲۲۰</span>
                        </div>
                    </div>
                </div>

                {/* Back Link */}
                <div className="text-center mt-8">
                    <Link href="/" className="text-green-600 hover:text-green-700 font-medium">
                        بازگشت به صفحه اصلی
                    </Link>
                </div>
            </div>
        </div>
    );
}
