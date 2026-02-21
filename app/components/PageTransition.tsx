'use client';

import { motion, Variants } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { ReactNode, useMemo } from 'react';

interface PageTransitionProps {
    children: ReactNode;
}

// Simplified, smooth page transition that doesn't cause visual jumps
// Using CSS-based opacity transition for better performance
const pageVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            duration: 0.15,
            ease: [0.4, 0, 0.2, 1], // easeOut cubic bezier
        },
    },
};

export default function PageTransition({ children }: PageTransitionProps) {
    const pathname = usePathname();

    // Memoize children to prevent unnecessary re-renders
    const content = useMemo(() => children, [children]);

    return (
        <motion.div
            key={pathname}
            initial="hidden"
            animate="visible"
            variants={pageVariants}
            className="flex-1"
            style={{ willChange: 'opacity' }}
        >
            {content}
        </motion.div>
    );
}
