'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { get, post, getPublic } from '@/lib/api';
import { Card, Badge, Button, LoadingSpinner, Modal } from '@/components/common/UIComponents';
import ProfileHeader from '@/components/profile/ProfileHeader';
import ProfileMainInfo from '@/components/profile/ProfileMainInfo';
import ProfileWorkHistory from '@/components/profile/ProfileWorkHistory';
import ProfileSidebar from '@/components/profile/ProfileSidebar';

interface Review {
    id: number;
    reviewerName: string;
    rating: number;
    comment: string;
    createdAt: string;
}

interface UserProfile {
    id: number;
    fullName: string;
    username: string;
    bio: string;
    skills: string;
    experiences: string;
    profileImage: string;
    userType: string;
    averageRating: number;
    reviewCount: number;
    completedProjects: number;
    reviews: Review[];
    province: string;
    city: string;
    companyName: string;
    companyDescription: string;
    companyLogo: string;
    companyWebsite: string;
    createdAt: string;
}

export default function UserProfilePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { user, isAuthenticated, isClient } = useAuth();
    const router = useRouter();

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Review Modal State
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [submittingReview, setSubmittingReview] = useState(false);

    const loadProfile = async () => {
        setLoading(true);
        try {
            // Use getPublic to NOT send Authorization header - profiles are public
            const response = await getPublic<any>(`/profiles/${id}`);
            console.log('Profile response:', response);

            // Handle different response formats:
            // 1. Direct object: { id: 17, fullName: "...", ... }
            // 2. ServiceResponse: { data: [{ id: 17, ... }], status: "OK" }
            let profileData: UserProfile | null = null;

            if (response) {
                if (response.data && Array.isArray(response.data) && response.data.length > 0) {
                    profileData = response.data[0];
                } else if (response.id) {
                    profileData = response;
                } else if (response.data && response.data.id) {
                    profileData = response.data;
                }
            }

            if (profileData && profileData.id) {
                setProfile(profileData);
            } else {
                console.error('Invalid profile response:', response);
                setError('کاربر یافت نشد');
            }
        } catch (err: any) {
            console.error('Profile load error:', err);
            setError(err?.message || 'خطا در بارگذاری پروفایل');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProfile();
    }, [id]);

    const handleSubmitReview = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmittingReview(true);
        try {
            await post(`/profiles/${id}/reviews`, {
                rating: reviewRating,
                comment: reviewComment
            });
            setShowReviewModal(false);
            setReviewComment('');
            loadProfile();
        } catch (err: any) {
            alert(err.message || 'خطا در ثبت نظر');
        } finally {
            setSubmittingReview(false);
        }
    };

    if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
    if (error || !profile) return <div className="text-center py-20 text-red-500 font-bold">{error || 'پروفایل یافت نشد'}</div>;

    const isOwnProfile = user?.id ? String(user.id) === String(profile.id) : false;

    return (
        <div className="min-h-screen bg-gray-50 pb-12">
            {/* Top Navigation Bar / Search Bar Placeholder (as seen in screenshot) */}
            {/* Note: This might be part of the main layout, but adding a specific style here if needed */}

            <div className="max-w-5xl mx-auto px-4 py-8">
                {/* 1. Header Section */}
                <ProfileHeader user={profile} isOwnProfile={isOwnProfile} />

                {/* 2. Main Content Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    {/* Left Column (Main Content) - In RTL this is actually Right visual, but grid col 1-2 normally */}
                    {/* Wait, RTL: First column is Right. Upwork has Sidebar on Right (in LTR) -> Sidebar on Left (in RTL)? 
                        Screenshot shows:
                        Top: Header
                        Below:
                          Left (in LTR screenshot): "View Profile" / Title / Bio / Work History
                          Right (in LTR screenshot): Buttons / Stats / Availability
                        
                        Since we are RTL:
                        The "Main Content" (Bio, Work History) should be on the RIGHT side?
                        No, usually main content is on the side we start reading.
                        
                        Let's look at the Persian input.
                        The screenshot provided is LTR (Upwork English).
                        The User wants "Similar to Upwork" but "RTL/Persian".
                        In RTL, the "Main Content" usually takes the Right side (start), and "Sidebar" takes Left.
                        
                        Let's structure:
                        md:col-span-2 -> Main Content
                        md:col-span-1 -> Sidebar
                    */}

                    <div className="md:col-span-2 space-y-6">
                        <ProfileMainInfo user={profile} />
                        <ProfileWorkHistory reviews={profile.reviews} />
                    </div>

                    <div className="md:col-span-1">
                        <ProfileSidebar user={profile} />
                    </div>
                </div>
            </div>

            {/* Review Modal */}
            <Modal isOpen={showReviewModal} onClose={() => setShowReviewModal(false)} title="ثبت نظر">
                <form onSubmit={handleSubmitReview} className="space-y-6">
                    <div className="text-center">
                        <label className="block text-sm font-medium text-gray-700 mb-3">امتیاز شما به همکاری</label>
                        <div className="flex gap-2 justify-center">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setReviewRating(star)}
                                    className={`text-4xl transition-all hover:scale-110 focus:outline-none ${star <= reviewRating ? 'text-yellow-400 drop-shadow-md' : 'text-gray-200'}`}
                                >
                                    ★
                                </button>
                            ))}
                        </div>
                        <p className="text-sm text-gray-500 mt-2 font-medium">
                            {reviewRating === 5 ? 'عالی' : reviewRating === 4 ? 'خیلی خوب' : reviewRating === 3 ? 'متوسط' : reviewRating === 2 ? 'ضعیف' : 'خیلی بد'}
                        </p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">نظر تشریحی</label>
                        <textarea
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            rows={4}
                            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-green-500 focus:outline-none transition-colors"
                            placeholder="تجربه همکاری خود را با جزئیات بنویسید..."
                            required
                        />
                    </div>
                    <Button type="submit" fullWidth loading={submittingReview} size="lg">ثبت نظر</Button>
                </form>
            </Modal>
        </div>
    );
}
