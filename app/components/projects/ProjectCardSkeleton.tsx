import React from 'react';
import { Card } from '@/components/common/UIComponents';
import { Skeleton } from '@/components/common/Skeleton';

export function ProjectCardSkeleton() {
    return (
        <Card className="h-full">
            <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                    <div className="flex gap-2">
                        <Skeleton className="h-6 w-16 rounded-full" />
                        <Skeleton className="h-6 w-12 rounded-full" />
                    </div>
                    <Skeleton className="h-4 w-16" />
                </div>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/3 mb-3" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-5/6 mb-4" />
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div>
                        <Skeleton className="h-3 w-8 mb-1" />
                        <Skeleton className="h-4 w-20" />
                    </div>
                    <div className="flex flex-col items-end">
                        <Skeleton className="h-3 w-12 mb-1" />
                        <Skeleton className="h-4 w-8" />
                    </div>
                </div>
                <Skeleton className="h-9 w-full mt-4 rounded-xl" />
            </div>
        </Card>
    );
}

export function ProjectGridSkeleton() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {Array.from({ length: 9 }).map((_, i) => (
                <ProjectCardSkeleton key={i} />
            ))}
        </div>
    );
}
