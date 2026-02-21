'use client';

import { useEffect, Suspense, useCallback, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import nprogress from 'nprogress';
import 'nprogress/nprogress.css';

// Configure nprogress for smooth, fast feedback
nprogress.configure({
    showSpinner: false,
    speed: 300,
    minimum: 0.1,
    trickleSpeed: 100,
});

function ProgressLoader() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const isNavigatingRef = useRef(false);

    // Complete progress when route changes
    useEffect(() => {
        if (isNavigatingRef.current) {
            nprogress.done();
            isNavigatingRef.current = false;
        }
    }, [pathname, searchParams]);

    // Listen for navigation events via link clicks
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const anchor = target.closest('a');

            if (!anchor) return;

            const href = anchor.getAttribute('href');
            if (!href) return;

            // Check if it's an internal navigation link
            const isInternal = href.startsWith('/') || href.startsWith(window.location.origin);
            const isSamePageAnchor = href.startsWith('#');
            const isExternalLink = anchor.target === '_blank';
            const hasDownload = anchor.hasAttribute('download');
            const isModifierKey = e.ctrlKey || e.metaKey || e.shiftKey || e.altKey;

            if (isInternal && !isSamePageAnchor && !isExternalLink && !hasDownload && !isModifierKey) {
                // Check if navigating to a different page
                const currentPath = window.location.pathname + window.location.search;
                const newPath = href.split('?')[0] + (href.includes('?') ? '?' + href.split('?')[1] : '');

                if (href !== currentPath && !href.startsWith(currentPath + '#')) {
                    nprogress.start();
                    isNavigatingRef.current = true;
                }
            }
        };

        // Use capture phase to catch events before they bubble
        document.addEventListener('click', handleClick, true);

        // Handle browser back/forward buttons
        const handlePopState = () => {
            nprogress.start();
            isNavigatingRef.current = true;
        };
        window.addEventListener('popstate', handlePopState);

        return () => {
            document.removeEventListener('click', handleClick, true);
            window.removeEventListener('popstate', handlePopState);
        };
    }, []);

    // Safety cleanup - if progress is stuck, force complete after timeout
    useEffect(() => {
        const checkStuck = setInterval(() => {
            if (isNavigatingRef.current) {
                // If still navigating after 5 seconds, force complete
                const checkTime = Date.now();
                setTimeout(() => {
                    if (isNavigatingRef.current) {
                        nprogress.done();
                        isNavigatingRef.current = false;
                    }
                }, 5000);
            }
        }, 1000);

        return () => clearInterval(checkStuck);
    }, []);

    return null;
}

export default function ProgressBar() {
    return (
        <Suspense fallback={null}>
            <ProgressLoader />
        </Suspense>
    );
}
