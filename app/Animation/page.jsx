"use client";
import React from "react";

// This component presents a unique "Minimalistic Phased Reveal" loading animation.
// It features a clean fade-in and subtle zoom pulse in a staggered sequence.
const LoadingAnimation = () => {
  return (
    <>
      {/* The main wrapper is given a dark background for contrast */}
      <div className="min-h-screen flex items-center justify-center bg-gray-950 font-sans loader-wrapper">
        
        {/* The main loader container. */}
        <div className="phased-reveal-loader flex gap-3 sm:gap-4 md:gap-6">
          <span>T</span>
          <span>G</span>
          <span>S</span>
        </div>
      </div>

      {/* Custom CSS for the "Minimalistic Phased Reveal" animation. */}
      <style jsx="true">{`
        .phased-reveal-loader {
          height: 10rem; 
          align-items: center;
          /* Keeping it flat for a clean, minimalistic aesthetic */
        }

        .phased-reveal-loader span {
          /* Base styles */
          font-family: 'Inter', sans-serif;
          font-size: 5rem; /* Responsive sizing base */
          line-height: 1;
          font-weight: 900;
          color: #ffaa01; /* Primary orange/gold color */
          display: inline-block;
          
          /* Initial, soft glow for the minimalistic look */
          text-shadow: 0 0 5px rgba(255, 170, 1, 0.3); 

          /* Apply the new, subtle animation: phased zoom and fade pulse */
          animation: phasedReveal 3s ease-in-out infinite alternate; 
          animation-fill-mode: both; 
        }

        /* Staggered timing creates a left-to-right initialization sequence */
        .phased-reveal-loader span:nth-child(1) {
          animation-delay: 0s;
        }
        .phased-reveal-loader span:nth-child(2) {
          animation-delay: 0.3s;
        }
        .phased-reveal-loader span:nth-child(3) {
          animation-delay: 0.6s;
        }

        /* Minimalistic Phased Reveal Animation */
        @keyframes phasedReveal {
          0% {
              /* Start: Almost invisible and slightly shrunk */
              opacity: 0.1;
              transform: scale(0.95);
              color: #ffaa01;
              text-shadow: none; 
          }
          50% {
              /* Midpoint: Fully revealed, slightly zoomed for emphasis, and intense glow */
              opacity: 1;
              transform: scale(1.02); 
              color: #ffffff; /* Bright white core at peak */
              text-shadow: 0 0 30px #ffffff, 0 0 15px #ff8800; /* Intense, clean glow */
          }
          100% {
              /* End: Settled back to normal scale, slight fade for continuity */
              opacity: 0.7;
              transform: scale(1);
              color: #ffaa01;
              text-shadow: 0 0 8px rgba(255, 170, 1, 0.4); 
          }
        }

        /* Media Queries for responsive text size */
        @media (min-width: 640px) {
          .phased-reveal-loader span {
            font-size: 8rem;
          }
        }
        @media (min-width: 768px) {
          .phased-reveal-loader span {
            font-size: 10rem;
          }
        }
      `}</style>
    </>
  );
};

export default LoadingAnimation;
