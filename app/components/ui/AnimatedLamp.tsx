'use client';

import React, { memo } from 'react';

/**
 * AnimatedLamp component - Optimized version using CSS animations
 * instead of JavaScript intervals for better performance.
 * This reduces re-renders and provides smoother animations.
 */
const AnimatedLamp = memo(function AnimatedLamp() {
    return (
        <div className="relative flex flex-col items-center w-full h-[300px] md:h-[500px] justify-start top-0 overflow-hidden md:overflow-visible">
            {/* Wire with CSS animation - Hidden on mobile */}
            <div
                className="w-1 bg-[#222222] h-20 md:h-32 origin-top hidden md:block" // Hidden on mobile
                style={{
                    animation: 'wire-swing 5s ease-in-out infinite',
                }}
            >
                {/* Lamp Container attached to wire end */}
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full">
                    <div className="relative">
                        {/* Volumetric Light Cone - CSS animation */}
                        <div
                            className="absolute top-full left-1/2 transform -translate-x-1/2 w-64 bg-gradient-to-b from-yellow-300/30 to-transparent blur-2xl origin-top -z-10"
                            style={{
                                clipPath: "polygon(0% 0%, 100% 0%, 80% 100%, 20% 100%)",
                                animation: 'light-pulse 3s ease-in-out infinite',
                                height: '300px',
                            }}
                        />

                        {/* Ambient Glow Blob - CSS animation */}
                        <div
                            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-yellow-400/20 rounded-full blur-3xl -z-10"
                            style={{ animation: 'glow-pulse 3s ease-in-out infinite' }}
                        />

                        {/* The SVG Bulb - Scaled for mobile and Rotated 180deg */}
                        <svg
                            width="200"
                            height="200"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="drop-shadow-xl scale-75 md:scale-100 rotate-0 md:rotate-180" // Rotated 180 on desktop only
                        >
                            {/* Glass Bulb - CSS animation for color */}
                            <circle
                                cx="12"
                                cy="9"
                                r="7"
                                className="lamp-bulb"
                                style={{ animation: 'bulb-glow 3s ease-in-out infinite' }}
                            />

                            {/* Internal Mechanics (Filament/Support) */}
                            <path
                                d="M11 14V9.75C11 9.05964 10.4404 8.5 9.75 8.5V8.5C9.05964 8.5 8.5 9.05964 8.5 9.75V9.75C8.5 10.4404 9.05964 11 9.75 11H14.25C14.9404 11 15.5 10.4404 15.5 9.75V9.75C15.5 9.05964 14.9404 8.5 14.25 8.5V8.5C13.5596 8.5 13 9.05964 13 9.75V14"
                                className="lamp-filament"
                                strokeWidth="0.5"
                                strokeLinecap="round"
                                style={{ animation: 'filament-glow 3s ease-in-out infinite' }}
                            />

                            {/* Socket Base */}
                            <path
                                fillRule="evenodd"
                                clipRule="evenodd"
                                d="M15 16.5637C15 16.4535 14.885 16.3806 14.784 16.4245C13.9307 16.7947 12.9893 17 12 17C11.0107 17 10.0693 16.7947 9.21605 16.4245C9.11496 16.3806 9 16.4535 9 16.5637V18.5C9 19.8807 10.1193 21 11.5 21H12.5C13.8807 21 15 19.8807 15 18.5V16.5637Z"
                                fill="#222222"
                            />
                        </svg>
                    </div>
                </div>
            </div>

            {/* CSS Animations - Defined inline to avoid globals.css bloat */}
            <style jsx>{`
                @keyframes wire-swing {
                    0%, 100% { transform: rotate(0deg); }
                    25% { transform: rotate(5deg); }
                    75% { transform: rotate(-5deg); }
                }
                
                @keyframes light-pulse {
                    0%, 100% { opacity: 0.6; transform: translateX(-50%) scaleY(1); }
                    50% { opacity: 0.3; transform: translateX(-50%) scaleY(0.8); }
                }
                
                @keyframes glow-pulse {
                    0%, 100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                    50% { opacity: 0.5; transform: translate(-50%, -50%) scale(0.9); }
                }
                
                @keyframes bulb-glow {
                    0%, 100% { 
                        fill: #fbbf24; 
                        fill-opacity: 0.9;
                        filter: drop-shadow(0 0 20px rgba(251, 191, 36, 0.6));
                    }
                    50% { 
                        fill: #2A4157; 
                        fill-opacity: 0.24;
                        filter: drop-shadow(0 0 0px rgba(0,0,0,0));
                    }
                }
                
                @keyframes filament-glow {
                    0%, 100% { stroke: #FEF08A; }
                    50% { stroke: #222222; }
                }
                
                .lamp-bulb {
                    fill: #fbbf24;
                    fill-opacity: 0.9;
                    filter: drop-shadow(0 0 20px rgba(251, 191, 36, 0.6));
                }
                
                .lamp-filament {
                    stroke: #FEF08A;
                }
            `}</style>
        </div>
    );
});

export default AnimatedLamp;
