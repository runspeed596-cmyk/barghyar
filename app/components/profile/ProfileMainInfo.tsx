'use client';

import React from 'react';
import { Badge } from '@/components/common/UIComponents';
import { Link2, Copy } from 'lucide-react';

interface ProfileMainInfoProps {
    user: any;
}

export default function ProfileMainInfo({ user }: ProfileMainInfoProps) {
    // Determine title: Use specialities or fallback to type
    const title = user.specialties
        ? user.specialties.split(',')[0]
        : (user.userType === 'CONTRACTOR' ? 'مهندس برق و متخصص فنی' : 'کارفرما');

    return (
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 mb-6">
            <div className="flex flex-col md:flex-row justify-between items-start gap-6 border-b border-gray-100 pb-6 mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">{title}</h2>
                    <div className="text-gray-500 text-sm">تخصص اصلی</div>
                </div>

                {user.hourlyRate && (
                    <div className="bg-gray-50 px-6 py-3 rounded-xl min-w-[150px] text-center">
                        <div className="text-lg font-bold text-gray-900">
                            {Number(user.hourlyRate).toLocaleString('fa-IR')}
                            <span className="text-sm font-normal text-gray-500 mr-1">تومان/ساعت</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Bio */}
            <div className="mb-8">
                <p className="text-gray-700 leading-8 whitespace-pre-line text-justify">
                    {user.bio || 'توضیحات درباره من ثبت نشده است.'}
                </p>
            </div>

            {/* Skills */}
            {user.skills && (
                <div className="space-y-3">
                    {/* <h3 className="font-bold text-gray-900">مهارت‌ها</h3> */}
                    <div className="flex flex-wrap gap-2">
                        {/* Parse skills safely */}
                        {(() => {
                            try {
                                if (!user.skills) return null;
                                let skillsArray: string[] = [];
                                if (user.skills.startsWith('[')) {
                                    skillsArray = JSON.parse(user.skills);
                                } else {
                                    skillsArray = user.skills.split(/[,-،]/);
                                }
                                return skillsArray.map((skill, index) => (
                                    <span key={index} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-sm transition-colors cursor-default">
                                        {skill.trim()}
                                    </span>
                                ));
                            } catch {
                                return null;
                            }
                        })()}
                    </div>
                </div>
            )}
        </div>
    );
}
