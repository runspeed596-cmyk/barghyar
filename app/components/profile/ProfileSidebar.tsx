'use client';

import React from 'react';
import { Card } from '@/components/common/UIComponents';

interface ProfileSidebarProps {
    user: any;
}

export default function ProfileSidebar({ user }: ProfileSidebarProps) {
    const stats = [
        { label: 'مجموع کارهای انجام شده', value: user.completedProjects || user.reviewCount || 0 }, // Using reviewCount as proxy for jobs if completedProjects is 0
        { label: 'کل ساعات انجام شده', value: user.totalHours || 0 },
    ];

    return (
        <div className="space-y-6">
            {/* Stats Card */}
            {user.userType === 'CONTRACTOR' && (
                <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100">
                    <div className="space-y-6">
                        {stats.map((stat, idx) => (
                            <div key={idx}>
                                <div className="text-lg font-bold text-gray-900 mb-1">{stat.value}</div>
                                <div className="text-sm text-gray-500">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Other Sidebar items like Education, Languages can go here */}
            {user.education && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-900 mb-4">تحصیلات</h3>
                    <p className="text-gray-600 text-sm whitespace-pre-line">{user.education}</p>
                </div>
            )}
        </div>
    );
}
