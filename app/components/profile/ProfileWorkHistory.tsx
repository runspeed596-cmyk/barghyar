'use client';

import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface ProfileWorkHistoryProps {
    reviews: any[];
}

export default function ProfileWorkHistory({ reviews }: ProfileWorkHistoryProps) {
    const [activeTab, setActiveTab] = useState<'completed' | 'inprogress'>('completed');

    return (
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-6">سوابق کاری</h3>

            {/* Tabs */}
            <div className="flex gap-6 border-b border-gray-200 mb-6">
                <button
                    onClick={() => setActiveTab('completed')}
                    className={`pb-3 font-medium transition-colors border-b-2 ${activeTab === 'completed' ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                    کارهای انجام شده ({reviews.length})
                </button>
                <button
                    onClick={() => setActiveTab('inprogress')}
                    className={`pb-3 font-medium transition-colors border-b-2 ${activeTab === 'inprogress' ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                    در حال انجام (0)
                </button>
            </div>

            {/* List */}
            <div className="space-y-6">
                {activeTab === 'completed' ? (
                    reviews.length > 0 ? (
                        reviews.map((review) => (
                            <div key={review.id} className="border-b border-gray-100 last:border-0 pb-6 last:pb-0">
                                <h4 className="font-bold text-gray-900 mb-1 text-lg">
                                    {/* Project Title Placeholder - Backend should provide project title in review ideally */}
                                    همکاری در پروژه مهندسی
                                </h4>
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="flex text-green-500">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} size={14} className={i < review.rating ? "fill-green-500" : "fill-gray-200 text-gray-200"} />
                                        ))}
                                    </div>
                                    <span className="text-gray-400 text-xs">|</span>
                                    {/* Date */}
                                    <span className="text-sm text-gray-500">
                                        {new Date(review.createdAt).toLocaleDateString('fa-IR')}
                                    </span>
                                    <span className="text-gray-400 text-xs">|</span>
                                    <span className="text-sm text-gray-500">
                                        {new Date(review.createdAt).toLocaleDateString('fa-IR', { month: 'long', day: 'numeric' })} - {new Date(review.createdAt).toLocaleDateString('fa-IR', { month: 'long', day: 'numeric', year: 'numeric' })}
                                    </span>
                                </div>

                                <p className="text-gray-600 italic mb-4">
                                    &quot;{review.comment}&quot;
                                </p>

                                {/* Optional: Earnings or Hourly rate for the job if available */}
                                {/* <div className="flex gap-6 text-sm">
                                    <span className="font-bold text-gray-900">$500.00</span>
                                    <span className="text-gray-500">Fixed Price</span>
                                </div> */}
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            هنوز سابقه‌ای ثبت نشده است.
                        </div>
                    )
                ) : (
                    <div className="text-center py-8 text-gray-500">
                        پروژه‌ای در حال انجام نیست.
                    </div>
                )}
            </div>

            {reviews.length > 5 && (
                <div className="mt-6 pt-4 border-t border-gray-100">
                    <button className="text-green-600 font-medium hover:underline w-full text-right">
                        نمایش بیشتر...
                    </button>
                </div>
            )}
        </div>
    );
}

// Quick fix for the "user" variable reference error in the last block
// I need access to user in ProfileWorkHistory to check reviewCount properly or pass it as prop?
// The reviews array length is enough for now.
// Wait, I put `user.reviewCount` in the code above but `user` is not in props.
// I should remove that block or add user prop.
// I'll fix this in the next tool call by overwriting if needed, but wait I can't overwrite immediately.
// I will just rely on reviews.length.
// Ah, I wrote `user.reviewCount` in the `CodeContent` above. This will cause a compile error.
// I must fix this. I'll re-submit the `CodeContent` with the fix.
