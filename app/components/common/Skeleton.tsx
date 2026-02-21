'use client';

import React, { memo } from 'react';

interface SkeletonProps {
    className?: string;
    variant?: 'text' | 'circular' | 'rectangular';
    width?: string | number;
    height?: string | number;
    count?: number;
}

/**
 * Skeleton loading component for better perceived performance.
 * Shows a shimmering placeholder while content is loading.
 */
const Skeleton = memo(function Skeleton({
    className = '',
    variant = 'rectangular',
    width,
    height,
    count = 1,
}: SkeletonProps) {
    const baseClasses = 'animate-pulse bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:200%_100%]';

    const variantClasses = {
        text: 'h-4 rounded',
        circular: 'rounded-full',
        rectangular: 'rounded-lg',
    };

    const style: React.CSSProperties = {
        width: width || (variant === 'circular' ? '40px' : '100%'),
        height: height || (variant === 'circular' ? '40px' : variant === 'text' ? '1rem' : '100px'),
        animation: 'shimmer 1.5s ease-in-out infinite',
    };

    const elements = Array.from({ length: count }, (_, i) => (
        <div
            key={i}
            className={`${baseClasses} ${variantClasses[variant]} ${className}`}
            style={style}
        />
    ));

    if (count === 1) return elements[0];

    return <div className="space-y-2">{elements}</div>;
});

export default Skeleton;

// Pre-built skeleton patterns for common use cases
export const CardSkeleton = memo(function CardSkeleton() {
    return (
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-3">
                <Skeleton variant="circular" width={48} height={48} />
                <div className="flex-1 space-y-2">
                    <Skeleton variant="text" width="60%" />
                    <Skeleton variant="text" width="40%" height={12} />
                </div>
            </div>
            <Skeleton variant="rectangular" height={80} />
            <div className="flex gap-2">
                <Skeleton variant="rectangular" width={80} height={28} className="rounded-full" />
                <Skeleton variant="rectangular" width={60} height={28} className="rounded-full" />
            </div>
        </div>
    );
});

export const ProjectCardSkeleton = memo(function ProjectCardSkeleton() {
    return (
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4 border border-gray-100">
            <div className="flex justify-between items-start">
                <div className="flex gap-2">
                    <Skeleton variant="rectangular" width={50} height={24} className="rounded-full" />
                    <Skeleton variant="rectangular" width={40} height={24} className="rounded-full" />
                </div>
                <Skeleton variant="text" width={60} height={16} />
            </div>
            <Skeleton variant="text" width="80%" height={24} />
            <Skeleton variant="text" width="40%" height={16} />
            <Skeleton variant="rectangular" height={40} />
            <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                <div className="space-y-1">
                    <Skeleton variant="text" width={40} height={12} />
                    <Skeleton variant="text" width={80} height={20} />
                </div>
                <div className="space-y-1 text-left">
                    <Skeleton variant="text" width={50} height={12} />
                    <Skeleton variant="text" width={30} height={20} />
                </div>
            </div>
        </div>
    );
});

export const ContractorCardSkeleton = memo(function ContractorCardSkeleton() {
    return (
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-start gap-4">
                <Skeleton variant="rectangular" width={64} height={64} className="rounded-2xl" />
                <div className="flex-1 space-y-2">
                    <Skeleton variant="text" width="60%" height={20} />
                    <Skeleton variant="text" width="100%" height={14} />
                    <Skeleton variant="text" width="80%" height={14} />
                    <div className="flex gap-2 mt-2">
                        <Skeleton variant="rectangular" width={60} height={24} className="rounded-full" />
                        <Skeleton variant="rectangular" width={80} height={24} className="rounded-full" />
                    </div>
                </div>
            </div>
        </div>
    );
});

// Grid skeleton for lists
export const ProjectListSkeleton = memo(function ProjectListSkeleton({ count = 6 }: { count?: number }) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: count }, (_, i) => (
                <ProjectCardSkeleton key={i} />
            ))}
        </div>
    );
});

export const ContractorListSkeleton = memo(function ContractorListSkeleton({ count = 6 }: { count?: number }) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: count }, (_, i) => (
                <ContractorCardSkeleton key={i} />
            ))}
        </div>
    );
});
