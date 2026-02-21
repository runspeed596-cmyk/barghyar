'use client';

import Link, { LinkProps } from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { ReactNode, useState, useCallback, MouseEvent } from 'react';
import nprogress from 'nprogress';

interface LoadingLinkProps extends LinkProps {
    children: ReactNode;
    className?: string;
    onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
    showSpinner?: boolean;
}

/**
 * A Link component that provides immediate visual feedback when clicked.
 * Shows a loading spinner and/or triggers nprogress for navigation feedback.
 */
export default function LoadingLink({
    children,
    className = '',
    onClick,
    showSpinner = false,
    href,
    ...props
}: LoadingLinkProps) {
    const pathname = usePathname();
    const [isLoading, setIsLoading] = useState(false);

    const handleClick = useCallback((e: MouseEvent<HTMLAnchorElement>) => {
        // Call original onClick if provided
        if (onClick) {
            onClick(e);
        }

        // If default was prevented, don't show loading
        if (e.defaultPrevented) return;

        // Check if navigating to a different page
        const targetPath = typeof href === 'string' ? href : href.pathname || '';
        if (targetPath !== pathname) {
            setIsLoading(true);
            nprogress.start();

            // Reset loading state after navigation (safety timeout)
            setTimeout(() => {
                setIsLoading(false);
            }, 3000);
        }
    }, [onClick, href, pathname]);

    return (
        <Link
            href={href}
            className={`${className} ${isLoading ? 'pointer-events-none opacity-70' : ''}`}
            onClick={handleClick}
            {...props}
        >
            {showSpinner && isLoading ? (
                <span className="inline-flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    {children}
                </span>
            ) : (
                children
            )}
        </Link>
    );
}
