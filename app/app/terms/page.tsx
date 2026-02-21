import React from 'react';
import { Card } from '@/components/common/UIComponents';

export default function TermsPage() {
    return (
        <div className="max-w-4xl mx-auto p-8">
            <Card className="p-8">
                <h1 className="text-3xl font-bold mb-6 text-gray-900">توافق‌نامه کاربری</h1>
                <div className="space-y-4 text-gray-700 leading-8 text-justify">
                    <p>
                        به AZ220 خوش آمدید. با استفاده از خدمات ما، شما با شرایط و قوانین زیر موافقت می‌کنید. لطفاً آن‌ها را با دقت مطالعه کنید.
                    </p>
                    <h2 className="text-xl font-bold mt-4">۱. تعاریف</h2>
                    <p>
                        کارفرما: شخصی که پروژه تعریف می‌کند.<br />
                        پیمانکار: شخصی که خدمات ارائه می‌دهد.
                    </p>
                    <h2 className="text-xl font-bold mt-4">۲. حساب کاربری</h2>
                    <p>
                        شما مسئول حفظ امنیت حساب کاربری خود هستید. تمامی فعالیت‌هایی که تحت حساب شما انجام می‌شود به عهده شماست.
                    </p>
                    <h2 className="text-xl font-bold mt-4">۳. پرداخت‌ها</h2>
                    <p>
                        پرداخت‌ها از طریق درگاه امن IDPay انجام می‌شود. AZ220 هیچگونه دسترسی به اطلاعات کارت بانکی شما ندارد.
                    </p>
                    <div className="mt-8 text-sm text-gray-500">
                        آخرین بروزرسانی: ۱۴۰۴/۱۱/۱۲
                    </div>
                </div>
            </Card>
        </div>
    );
}
