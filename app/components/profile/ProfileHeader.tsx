'use client';

import React from 'react';
import { MapPin, Heart, Share2, Award, Clock, Briefcase } from 'lucide-react';
import { Button, Badge } from '@/components/common/UIComponents';

interface ProfileHeaderProps {
    user: any;
    isOwnProfile: boolean;
}

export default function ProfileHeader({ user, isOwnProfile }: ProfileHeaderProps) {
    const jobSuccess = user.averageRating ? Math.round((user.averageRating / 5) * 100) : 0;

    // Calculate total hours or approximate
    const totalHours = user.totalHours || 0; // If backend doesn't have it, default to 0
    const totalJobs = user.reviewCount || 0;

    return (
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 mb-6">
            <div className="flex flex-col md:flex-row gap-6 md:gap-8">
                {/* Avatar Section */}
                <div className="relative shrink-0 mx-auto md:mx-0">
                    <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-white shadow-md relative">
                        {user.profileImage ? (
                            <img
                                src={user.profileImage.startsWith('http') ? user.profileImage : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/${user.profileImage}`}
                                alt={user.fullName}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full bg-gray-100 flex items-center justify-center text-3xl font-bold text-gray-400">
                                {user.fullName?.[0] || '?'}
                            </div>
                        )}
                    </div>
                    {/* Online Status */}
                    <div className="absolute bottom-2 right-2 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                </div>

                {/* Info Section */}
                <div className="flex-1 text-center md:text-right">
                    <div className="flex flex-col md:flex-row justify-between items-start">
                        <div>
                            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">
                                {user.username}
                            </h1>
                            {user.fullName && (
                                <div className="text-gray-500 text-lg mb-3">
                                    {user.fullName}
                                </div>
                            )}
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-gray-500 text-sm mb-4">
                                {(user.province || user.city) && (
                                    <div className="flex items-center gap-1">
                                        <MapPin size={16} />
                                        <span>{user.city}، {user.province}</span>
                                    </div>
                                )}
                                <div className="hidden md:block text-gray-300">|</div>
                                <div className="flex items-center gap-1 dir-ltr">
                                    <span>IR Time</span>
                                    <Clock size={16} />
                                </div>
                            </div>
                        </div>

                        {/* Actions (Save/Share) */}
                        <div className="flex gap-2 w-full md:w-auto justify-center md:justify-end mt-4 md:mt-0">
                            {!isOwnProfile && (
                                <button className="p-2 rounded-full hover:bg-green-50 text-green-600 border border-green-200 transition-colors">
                                    <Heart size={20} />
                                </button>
                            )}
                            {/* <button className="p-2 rounded-full hover:bg-gray-100 text-gray-500 border border-gray-200 transition-colors">
                                <Share2 size={20} />
                            </button> */}
                            {!isOwnProfile && (
                                <Button variant="success" size="sm" className="rounded-full px-6">
                                    دعوت به کار
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Stats Row */}
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-8 mt-6">
                        {/* Job Success */}
                        {jobSuccess > 0 && (
                            <div className="flex items-center gap-2">
                                <div className="relative w-10 h-10">
                                    <svg className="w-full h-full transform -rotate-90">
                                        <circle cx="20" cy="20" r="18" stroke="#f3f4f6" strokeWidth="4" fill="none" />
                                        <circle cx="20" cy="20" r="18" stroke="#22c55e" strokeWidth="4" fill="none" strokeDasharray="113" strokeDashoffset={113 - (113 * jobSuccess) / 100} />
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-gray-700">
                                        {jobSuccess}%
                                    </div>
                                </div>
                                <div className="text-start">
                                    <div className="text-xs text-gray-500">موفقیت شغلی</div>
                                    <div className="text-sm font-bold text-gray-800">Job Success</div>
                                </div>
                            </div>
                        )}

                        {/* Top Rated Badge (Mock logic: rating > 4.5) */}
                        {user.averageRating >= 4.5 && (
                            <div className="flex items-center gap-2 text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full ring-1 ring-blue-100">
                                <Award size={18} />
                                <span className="text-sm font-semibold">Top Rated</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Divider for separate section mentioned in prompt "Top of all pages similar" */}
        </div>
    );
}
