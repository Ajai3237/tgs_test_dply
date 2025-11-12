"use client";

import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import Header from "@/Components/Header";
import Footer from "@/Components/Footer";
import Head from "next/head";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import WhatsAppButton from "@/Components/WhatsAppButton";
import LoadingAnimation from "@/app/Animation/page";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export default function RootLayout({ children }) {
  
  
 

  

  return (
    <html lang="en">
      <Head>
        <link
          rel="preconnect"
          href="https://ka-f.fontawesome.com"
          crossOrigin="true"
        />
      </Head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <Script
          src="https://kit.fontawesome.com/17edda2936.js"
          crossOrigin="anonymous"
        />

        {/* Always render Header/Footer */}
        <Header />
        <main>{children}</main>
        <WhatsAppButton />
        <Footer />

    
        
      </body>
    </html>
  );
}
