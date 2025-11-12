"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import GlobalApi from "@/app/_uitils/GlobalApi";

function Footer() {
    const [footerData, setFooterData] = useState([]);

    useEffect(() => {
        GlobalApi.getFooterData()
            .then((res) => {
                setFooterData(res?.data?.data || []);
                console.log("footer ->", res?.data?.data);
            })
            .catch((err) => {
                console.error("Error fetching footer:", err);
            });
    }, []);

    // ---- Safe image URL builder ----
    const base = process.env.NEXT_PUBLIC_STRAPI_URL ?? "";
    // try both your custom shape and the raw Strapi shape
    const rawUrl =
        footerData?.[0]?.footer_gemimage?.[0]?.url ??
        footerData?.[0]?.attributes?.footer_gemimage?.data?.[0]?.attributes?.url;

    const gemUrl = rawUrl
        ? rawUrl.startsWith("http")
            ? rawUrl
            : `${base}${rawUrl}`
        : "/fallback.webp";

    return (
        <>
            <footer className="bg-[#1a1a1a] text-gray-300 py-10">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 text-center md:text-left">
                    {/* Column 1 */}
                    <div>
                        <h3 className="text-white font-semibold mb-3">Follow Us</h3>

                        <div className="flex flex-col items-center lg:items-start gap-4">
                            {/* ✅ Social Icons */}
                            <div className="flex justify-center lg:justify-start gap-3">
                                <a
                                    href="https://www.facebook.com/TraitsGlobalSolutions"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-10 h-10 flex items-center justify-center rounded-full bg-[#DA9E27] text-white hover:bg-yellow-500"
                                >
                                    <i className="fa-brands fa-facebook-f" />
                                </a>
                                <a
                                    href="https://www.instagram.com/traitsglobalsolutions/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-10 h-10 flex items-center justify-center rounded-full bg-[#DA9E27] text-white hover:bg-yellow-500"
                                >
                                    <i className="fa-brands fa-instagram" />
                                </a>
                                <a
                                    href="https://youtube.com"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-10 h-10 flex items-center justify-center rounded-full bg-[#DA9E27] text-white hover:bg-yellow-500"
                                >
                                    <i className="fa-brands fa-youtube" />
                                </a>
                            </div>

                            {/* ✅ Company Logo */}
                            <div className="flex justify-center lg:justify-start ">
                                <img
                                    src={gemUrl}
                                    alt="Company Logo"
                                    className="w-32 md:w-40 lg:w-48 object-contain"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Column 2 */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">
                            {footerData?.[0]?.footer_subtittle1}
                        </h3>
                        <ul className="space-y-2">
                            <li className="flex items-center justify-center md:justify-start gap-2 hover:text-yellow-400 cursor-pointer">
                                <Link href="/" className="flex items-center gap-2">
                                    {footerData?.[0]?.footer_subtittle1_1}
                                </Link>
                            </li>
                            <li className="flex items-center justify-center md:justify-start gap-2 hover:text-yellow-400 cursor-pointer">
                                <Link href="/About" className="flex items-center gap-2">
                                    {footerData?.[0]?.footer_subtittle1_2}
                                </Link>
                            </li>
                            <li className="flex items-center justify-center md:justify-start gap-2 hover:text-yellow-400 cursor-pointer">
                                <Link href="/Services" className="flex items-center gap-2">
                                    {footerData?.[0]?.footer_subtittle1_3}
                                </Link>
                            </li>
                            <li className="flex items-center justify-center md:justify-start gap-2 hover:text-yellow-400 cursor-pointer">
                                <Link href="/Career" className="flex items-center gap-2">
                                    {footerData?.[0]?.footer_subtittle1_4}
                                </Link>
                            </li>
                            <li className="flex items-center justify-center md:justify-start gap-2 hover:text-yellow-400 cursor-pointer">
                                <Link href="/Contact" className="flex items-center gap-2">
                                    {footerData?.[0]?.footer_subtittle1_5}
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Column 4 */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">
                            {footerData?.[0]?.footer_subtittle2}
                        </h3>
                        <ul className="space-y-2">
                            <li className="flex items-center justify-center md:justify-start gap-2 hover:text-yellow-400 cursor-pointer">
                                {footerData?.[0]?.footer_subtittle2_1}
                            </li>
                            <li className="flex items-center justify-center md:justify-start gap-2 hover:text-yellow-400 cursor-pointer">
                                {footerData?.[0]?.footer_subtittle2_2}
                            </li>
                            <li className="flex items-center justify-center md:justify-start gap-2 hover:text-yellow-400 cursor-pointer">
                                {footerData?.[0]?.footer_subtittle2_3}
                            </li>
                            <li className="flex items-center justify-center md:justify-start gap-2 hover:text-yellow-400 cursor-pointer">
                                {footerData?.[0]?.footer_subtittle2_4}
                            </li>
                            <li className="flex items-center justify-center md:justify-start gap-2 hover:text-yellow-400 cursor-pointer">
                                {footerData?.[0]?.footer_subtittle2_5}
                            </li>
                        </ul>
                    </div>

                    {/* Column 3 */}
                    <div>
                        <p className="mb-4">{footerData?.[0]?.footer_contact}</p>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-10 border-t border-gray-700 pt-5 flex flex-col md:flex-row items-center justify-between max-w-7xl mx-auto px-6 text-sm text-gray-400">
                    <p>
                        © 2025 Created By:{" "}
                        <span className="text-white font-medium">Traits Global Solutions.</span>
                    </p>
                    <div className="flex gap-4 mt-3 md:mt-0">
                        <a href="#" className="hover:text-yellow-400">Terms Of Use</a>
                        <a href="#" className="hover:text-yellow-400">Privacy Policy</a>
                    </div>
                </div>
            </footer>
        </>
    );
}

export default Footer;
