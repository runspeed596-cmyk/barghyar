'use client';

import { useState } from 'react';
import { User } from 'lucide-react';

interface AvatarProps {
    src?: string | null;
    alt: string;
    size?: number;
    className?: string;
}

export default function Avatar({ src, alt, size = 10, className = "" }: AvatarProps) {
    const [error, setError] = useState(false);

    if (!src || error) {
        return (
            <div
                className={`bg-slate-100 rounded-full flex items-center justify-center text-slate-500 overflow-hidden ${className}`}
                style={{ width: `${size * 0.25}rem`, height: `${size * 0.25}rem` }}
            >
                <User className="w-1/2 h-1/2" />
            </div>
        );
    }

    return (
        <div
            className={`rounded-full overflow-hidden ${className}`}
            style={{ width: `${size * 0.25}rem`, height: `${size * 0.25}rem` }}
        >
            <img
                src={src}
                alt={alt}
                className="w-full h-full object-cover"
                onError={() => setError(true)}
            />
        </div>
    );
}
