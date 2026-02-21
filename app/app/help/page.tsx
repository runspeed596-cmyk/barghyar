'use client';

import React, { useState } from 'react';
import Link from 'next/link';

const faqs = [
    {
        q: 'چگونه می‌توانم پروژه ثبت کنم؟',
        a: 'پس از ورود به حساب کاربری، از داشبورد روی «ثبت پروژه جدید» کلیک کنید. فرم را با جزئیات شامل عنوان، توضیحات، بودجه، مهارت‌های مورد نیاز و مدت زمان تکمیل کنید.'
    },
    {
        q: 'چگونه به عنوان پیمانکار ثبت‌نام کنم؟',
        a: 'هنگام ثبت‌نام، نوع حساب خود را «پیمانکار» انتخاب کنید. سپس پروفایل خود را تکمیل کنید (شامل مهارت‌ها، سوابق کاری، شماره شبا و کد ملی).'
    },
    {
        q: 'سیستم پرداخت امانی چگونه کار می‌کند؟',
        a: 'در سیستم امانی، مبلغ پروژه توسط کارفرما به حساب واسطه واریز می‌شود. پس از تکمیل پروژه و تایید کارفرما، مبلغ به حساب پیمانکار واریز می‌شود. این سیستم از حقوق هر دو طرف محافظت می‌کند.'
    },
    {
        q: 'چگونه بهترین پیمانکار را انتخاب کنم؟',
        a: 'پیشنهادات دریافتی را بر اساس قیمت، زمان‌بندی و سابقه کار پیمانکار مقایسه کنید. می‌توانید پروفایل پیمانکاران و امتیازات آن‌ها را مشاهده کرده و با آن‌ها چت کنید.'
    },
    {
        q: 'آیا می‌توانم پروژه را لغو کنم؟',
        a: 'بله، در صورت نیاز می‌توانید پروژه را لغو کنید. در صورتی که پروژه در حال انجام باشد، دلیل لغو باید ذکر شود و مدیریت سایت آن را بررسی می‌کند.'
    },
    {
        q: 'گزارش پیشرفت پروژه چیست؟',
        a: 'پیمانکار موظف است در بازه‌های زمانی مشخص (روزانه، هفتگی یا ماهانه) گزارش پیشرفت ارسال کند. این گزارش شامل توضیحات، درصد پیشرفت و فایل‌های ضمیمه (عکس/ویدیو) است.'
    },
    {
        q: 'آیا اطلاعات شخصی من امن است؟',
        a: 'بله، تمام اطلاعات شخصی با رمزنگاری ذخیره شده و فقط در حد نیاز نمایش داده می‌شود. سیاست حفظ حریم خصوصی ما را مطالعه کنید.'
    },
];

const guides = [
    {
        title: 'راهنمای کارفرمایان',
        icon: (
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
        ),
        steps: [
            'ثبت‌نام و ایجاد حساب کارفرما',
            'تکمیل پروفایل شامل نام، کد ملی و شماره شبا',
            'ثبت پروژه جدید با جزئیات کامل',
            'بررسی پیشنهادات پیمانکاران',
            'انتخاب بهترین پیمانکار',
            'پیگیری پیشرفت پروژه',
            'تایید تکمیل و پرداخت',
        ]
    },
    {
        title: 'راهنمای پیمانکاران',
        icon: (
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
        ),
        steps: [
            'ثبت‌نام و ایجاد حساب پیمانکار',
            'تکمیل پروفایل شامل مهارت‌ها و سوابق',
            'جستجو و مشاهده پروژه‌های باز',
            'ارسال پیشنهاد با قیمت و زمان‌بندی',
            'در صورت انتخاب، شروع پروژه',
            'ارسال گزارش‌های پیشرفت منظم',
            'تکمیل پروژه و دریافت پرداخت',
        ]
    },
];

export default function HelpPage() {
    const [openFaq, setOpenFaq] = useState<number | null>(null);

    return (
        <div className="min-h-screen bg-white" dir="rtl">
            <div className="max-w-4xl mx-auto px-4 py-12">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold text-gray-900 mb-3">راهنما و سوالات متداول</h1>
                    <p className="text-gray-600">پاسخ سوالات شما و راهنمای استفاده از AZ220</p>
                </div>

                {/* Guides */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                    {guides.map((guide) => (
                        <div key={guide.title} className="border-2 border-green-200 rounded-xl p-6 bg-green-50/30">
                            <div className="flex items-center gap-2 mb-4">
                                {guide.icon}
                                <h2 className="font-bold text-gray-900">{guide.title}</h2>
                            </div>
                            <ol className="space-y-2">
                                {guide.steps.map((step, idx) => (
                                    <li key={idx} className="flex items-start gap-3 text-sm text-gray-700">
                                        <span className="w-5 h-5 bg-green-500 text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                                            {(idx + 1).toLocaleString('fa-IR')}
                                        </span>
                                        {step}
                                    </li>
                                ))}
                            </ol>
                        </div>
                    ))}
                </div>

                {/* FAQ */}
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">سوالات متداول</h2>
                    <div className="space-y-3">
                        {faqs.map((faq, idx) => (
                            <div key={idx} className="border border-gray-200 rounded-xl overflow-hidden">
                                <button
                                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                                    className="w-full flex items-center justify-between p-4 text-right hover:bg-gray-50 transition-colors"
                                >
                                    <span className="font-medium text-gray-900 text-sm">{faq.q}</span>
                                    <svg
                                        className={`w-5 h-5 text-gray-400 transition-transform shrink-0 ${openFaq === idx ? 'rotate-180' : ''}`}
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                {openFaq === idx && (
                                    <div className="px-4 pb-4 text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
                                        {faq.a}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* CTA */}
                <div className="bg-gray-50 rounded-2xl p-8 text-center mt-10">
                    <h3 className="font-bold text-gray-900 mb-2">سوال دیگری دارید؟</h3>
                    <p className="text-sm text-gray-600 mb-4">با تیم پشتیبانی ما تماس بگیرید</p>
                    <div className="flex items-center justify-center gap-2 text-green-600 font-medium">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                        <span>info@az220.ir</span>
                    </div>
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
