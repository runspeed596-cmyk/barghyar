'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function SupportPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitted(true);
    };

    return (
        <div className="min-h-screen bg-white" dir="rtl">
            <div className="max-w-4xl mx-auto px-4 py-12">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">تماس و پشتیبانی</h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        تیم پشتیبانی ۲۲۰ آماده پاسخگویی به سوالات شما است
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                    {/* Contact Info */}
                    <div className="space-y-6">
                        <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900">تماس تلفنی</h3>
                                    <p className="text-green-700 font-bold text-lg">۰۲۱-۲۲۰</p>
                                </div>
                            </div>
                            <p className="text-sm text-gray-600">۷ روز هفته، ۲۴ ساعته پاسخگوی شما هستیم.</p>
                        </div>

                        <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900">ایمیل</h3>
                                    <a href="mailto:info@220.ir" className="text-green-700 font-bold text-lg hover:underline">info@220.ir</a>
                                </div>
                            </div>
                            <p className="text-sm text-gray-600">پاسخ ایمیل‌ها حداکثر تا ۲۴ ساعت کاری.</p>
                        </div>

                        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 bg-gray-500 rounded-lg flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900">ساعات کاری</h3>
                                    <p className="text-gray-700">شنبه تا پنج‌شنبه: ۹ صبح تا ۶ عصر</p>
                                </div>
                            </div>
                            <p className="text-sm text-gray-600">پشتیبانی آنلاین ۲۴ ساعته فعال است.</p>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                        {submitted ? (
                            <div className="text-center py-12">
                                <div className="mb-4">
                                    <svg className="w-16 h-16 text-green-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">پیام شما ارسال شد</h3>
                                <p className="text-gray-600">تیم پشتیبانی در اسرع وقت با شما تماس خواهد گرفت.</p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <h3 className="font-bold text-lg text-gray-900 mb-4">ارسال پیام</h3>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">نام و نام خانوادگی</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                                        placeholder="نام خود را وارد کنید"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">ایمیل</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                                        placeholder="example@email.com"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">موضوع</label>
                                    <select
                                        value={subject}
                                        onChange={(e) => setSubject(e.target.value)}
                                        required
                                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                                    >
                                        <option value="">انتخاب موضوع...</option>
                                        <option value="technical">مشکل فنی</option>
                                        <option value="payment">مشکل پرداخت</option>
                                        <option value="account">مشکل حساب کاربری</option>
                                        <option value="project">سوال درباره پروژه</option>
                                        <option value="other">سایر</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">پیام شما</label>
                                    <textarea
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        required
                                        rows={5}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                                        placeholder="پیام خود را بنویسید..."
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="w-full py-3 bg-green-500 text-white rounded-lg font-bold hover:bg-green-600 transition-colors"
                                >
                                    ارسال پیام
                                </button>
                            </form>
                        )}
                    </div>
                </div>

                {/* FAQ Quick Links */}
                <div className="bg-gray-50 rounded-2xl p-8 text-center">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">شاید پاسخ سوال شما اینجا باشد</h2>
                    <p className="text-gray-600 mb-6">قبل از تماس، صفحه راهنما و سوالات متداول را بررسی کنید.</p>
                    <div className="flex flex-wrap justify-center gap-4">
                        <Link href="/help" className="px-6 py-3 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors">
                            راهنما و سوالات متداول
                        </Link>
                        <Link href="/about" className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors">
                            درباره ۲۲۰
                        </Link>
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
