import type { Metadata } from 'next';
import { Vazirmatn } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import ClientLayout from '@/components/ClientLayout';

const vazirmatn = Vazirmatn({
    subsets: ['arabic'],
    display: 'swap',
    variable: '--font-vazirmatn',
});

export const metadata: Metadata = {
    title: 'AZ220 | بازار خدمات مهندسی برق',
    description: 'یافتن برق‌کار مجرب برای پروژه‌های شما در هر اندازه، هر زمان، با بهترین قیمت',
    keywords: ['برق', 'برق‌کار', 'خدمات برقی', 'پیمانکار برق', 'نصب برق'],
};

import ProgressBar from '@/components/ui/ProgressBar';

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="fa" dir="rtl" className={vazirmatn.variable}>
            <body className={`${vazirmatn.className} antialiased`}>
                <ProgressBar />
                <AuthProvider>
                    <ClientLayout>{children}</ClientLayout>
                </AuthProvider>
            </body>
        </html>
    );
}
