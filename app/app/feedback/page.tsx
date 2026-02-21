'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function FeedbackPage() {
    const [type, setType] = useState('suggestion');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [rating, setRating] = useState(0);
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitted(true);
    };

    const feedbackTypes = [
        { value: 'suggestion', label: 'پیشنهاد', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>, color: 'bg-blue-50 border-blue-200 text-blue-700' },
        { value: 'complaint', label: 'شکایت', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg>, color: 'bg-red-50 border-red-200 text-red-700' },
        { value: 'criticism', label: 'انتقاد', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>, color: 'bg-yellow-50 border-yellow-200 text-yellow-700' },
        { value: 'praise', label: 'تشکر و قدردانی', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>, color: 'bg-green-50 border-green-200 text-green-700' },
    ];

    return (
        <div className="min-h-screen bg-white" dir="rtl">
            <div className="max-w-3xl mx-auto px-4 py-12">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">انتقاد، شکایت و پیشنهادات</h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        نظرات شما برای بهبود خدمات ۲۲۰ بسیار ارزشمند است
                    </p>
                </div>

                {submitted ? (
                    <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
                        <div className="mb-4">
                            <svg className="w-16 h-16 text-green-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">با تشکر از بازخورد شما</h2>
                        <p className="text-gray-600 mb-6">نظر شما ثبت شد و توسط تیم ما بررسی خواهد شد.</p>
                        <Link href="/" className="px-6 py-3 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors inline-block">
                            بازگشت به صفحه اصلی
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Feedback Type */}
                        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                            <h2 className="font-bold text-lg text-gray-900 mb-4">نوع بازخورد</h2>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                {feedbackTypes.map((ft) => (
                                    <button
                                        key={ft.value}
                                        type="button"
                                        onClick={() => setType(ft.value)}
                                        className={`p-4 rounded-xl border-2 text-center transition-all ${type === ft.value ? ft.color + ' border-current' : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'}`}
                                    >
                                        <div className="flex justify-center mb-2">{ft.icon}</div>
                                        <span className="text-sm font-medium">{ft.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Rating */}
                        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                            <h2 className="font-bold text-lg text-gray-900 mb-4">امتیاز کلی شما به ۲۲۰</h2>
                            <div className="flex gap-2 justify-center">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setRating(star)}
                                        className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all ${star <= rating ? 'bg-yellow-400 border-yellow-400 text-white' : 'bg-gray-50 border-gray-200 text-gray-400 hover:border-yellow-300'}`}
                                    >
                                        <svg className="w-6 h-6" fill={star <= rating ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Form Fields */}
                        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
                            <h2 className="font-bold text-lg text-gray-900 mb-4">اطلاعات شما</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">نام (اختیاری)</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                                        placeholder="نام خود را وارد کنید"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">ایمیل (اختیاری)</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                                        placeholder="example@email.com"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">پیام شما <span className="text-red-500">*</span></label>
                                <textarea
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    required
                                    rows={6}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                                    placeholder="نظر، انتقاد یا پیشنهاد خود را بنویسید..."
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full py-3 bg-green-500 text-white rounded-lg font-bold hover:bg-green-600 transition-colors"
                            >
                                ارسال بازخورد
                            </button>
                        </div>
                    </form>
                )}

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
