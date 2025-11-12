"use client";
import { useEffect, useState, useRef } from "react";
import { FaWhatsapp } from "react-icons/fa";

export default function WhatsAppButton() {
    const phoneNumber = "9745067890";
    const message = "Hello! I’d like to make an enquiry.";
    const whatsappLink = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

    
    const [autoVisible, setAutoVisible] = useState(false);
    const [hovered, setHovered] = useState(false);
    const showTimerRef = useRef(null);
    const hideTimerRef = useRef(null);

    useEffect(() => {
        
        showTimerRef.current = setTimeout(() => {
            setAutoVisible(true);

            
            hideTimerRef.current = setTimeout(() => {
                setAutoVisible(false);
            }, 5000);
        }, 5000);

        return () => {
            if (showTimerRef.current) clearTimeout(showTimerRef.current);
            if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
        };
    }, []);

   
    const visible = autoVisible || hovered;

    const handleTouchStart = () => setHovered(true);
    const handleTouchEnd = () => setTimeout(() => setHovered(false), 200);

    return (
        <div
            className="fixed bottom-6 right-6 z-50 flex items-center"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >

            {/* Tooltip container */}
            <div className="relative mr-5 sm:mr-4"> 
                <div
                    aria-hidden={!visible}
                    role="status"
                    aria-live="polite"
                    className={`absolute right-10 sm:right-12 md:right-14 top-1/2 -translate-y-1/2
                transition-all duration-300 ease-out transform
                whitespace-nowrap shadow-lg
                ${visible
                            ? "opacity-100 translate-x-0 pointer-events-auto"
                            : "opacity-0 translate-x-2 pointer-events-none"}`}
                >
                    <div
                        className={`bg-white text-black 
                  px-2.5 sm:px-3 md:px-4 
                  py-1.5 sm:py-2 md:py-2.5 
                  rounded-lg border border-black/10 
                  ${hovered ? "font-semibold" : "font-medium"}
                  text-xs sm:text-sm md:text-base leading-tight sm:leading-normal`}
                    >
                        <span className="block text-center sm:text-left">
                            Have a question? Let’s chat
                        </span>
                    </div>

                   
                    <div
                        className="absolute -right-2 top-1/2 -translate-y-1/2 w-0 h-0
                 border-t-8 border-t-transparent
                 border-b-8 border-b-transparent
                 border-l-8 border-l-white"
                        style={{ filter: "drop-shadow(0 1px 0 rgba(0,0,0,0.08))" }}
                    />
                </div>
            </div>


            {/* WhatsApp  */}
            <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                onFocus={() => setHovered(true)}
                onBlur={() => setHovered(false)}
                className="bg-green-500 hover:bg-green-600 text-white p-3 sm:p-4 md:p-5 rounded-full shadow-lg transition-transform transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-green-300"
                aria-label="Chat on WhatsApp"
            >
                <FaWhatsapp className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7" />
            </a>
        </div>
    );
}
