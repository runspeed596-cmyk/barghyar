import React from 'react';
import { Card } from '@/components/common/UIComponents';

export default function PrivacyPage() {
    return (
        <div className="max-w-4xl mx-auto p-8">
            <Card className="p-8">
                <h1 className="text-3xl font-bold mb-6 text-gray-900">سیاست حفظ حریم خصوصی</h1>
                <div className="space-y-4 text-gray-700 leading-8 text-justify">
                    <p>
                        در AZ220، حریم خصوصی شما برای ما اهمیت بسیار زیادی دارد. این سند توضیح می‌دهد که چه اطلاعاتی را جمع‌آوری می‌کنیم و چگونه از آن‌ها استفاده می‌کنیم.
                    </p>
                    <h2 className="text-xl font-bold mt-4">۱. اطلاعات جمع‌آوری شده</h2>
                    <p>
                        ما اطلاعاتی نظیر نام، کد ملی، شماره تلفن و ایمیل را برای احراز هویت و ارائه خدمات جمع‌آوری می‌کنیم.
                    </p>
                    <h2 className="text-xl font-bold mt-4">۲. استفاده از اطلاعات</h2>
                    <p>
                        اطلاعات شما صرفاً برای بهبود خدمات، برقراری ارتباط و تراکنش‌های مالی استفاده می‌شود و به هیچ وجه به اشخاص ثالث فروخته نخواهد شد.
                    </p>
                    <h2 className="text-xl font-bold mt-4">۳. امنیت اطلاعات</h2>
                    <p>
                        ما از پروتکل‌های امنیتی استاندارد برای حفاظت از داده‌های شما در برابر دسترسی‌های غیرمجاز استفاده می‌کنیم.
                    </p>
                    <div className="mt-8 text-sm text-gray-500">
                        آخرین بروزرسانی: ۱۴۰۴/۱۱/۱۲
                    </div>
                </div>
            </Card>
        </div>
    );
}
