"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Head from "next/head";
import GlobalApi from "../_uitils/GlobalApi";

/* tiny helper for shimmer blocks */
const Skeleton = ({ className = "" }) => <div className={`shimmer ${className}`} />;

function Careerpage() {
  const [CareerData, setCareerData] = useState([]);
  const isLoading = CareerData.length === 0;

  const getCareerDataList = () => {
    GlobalApi.getCareerData()
      .then((res) => {
        setCareerData(res.data.data ?? []);
        console.log(res.data.data);
      })
      .catch((err) => {
        console.error("Error fetching category:", err);
        setCareerData([]);
      });
  };

  useEffect(() => {
    getCareerDataList();
  }, []);

  const data = CareerData?.[0] ?? {};

  const bannerImage =
    data?.career_banner_img?.[0]?.url ??
    data?.career_banner_img ??
    "";

  const bannerText = (data?.career_banner_text ?? "") + "";
  const bannerParts = bannerText.split(/career/i);
  const bannerBefore = bannerParts[0] ?? "";
  const bannerAfter = bannerParts[1] ?? "";

  const buildCareerTitle = (data?.build_career_title ?? "CAREER") + "";
  const buildCareerParts = buildCareerTitle.split("CAREER");
  const buildBefore = buildCareerParts[0] ?? "";
  const buildAfter = buildCareerParts[1] ?? "";

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 50 },
    visible: (i) => ({
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { delay: i * 0.2, type: "spring", stiffness: 80, damping: 12 },
    }),
  };

  return (
    <>
      {/* Hero Section */}
      <div
        className="relative w-full h-[550px] sm:h-[500px] md:h-[640px] bg-cover bg-center overflow-hidden"
        style={{
          backgroundImage: !isLoading ? `url(${bannerImage})` : undefined,
        }}
      >
        <div className="absolute inset-0 bg-black/30"></div>

        {isLoading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-4">
            <Skeleton className="h-10 w-64 rounded-lg" />
            <Skeleton className="h-4 w-[60%] rounded-md" />
            <Skeleton className="h-4 w-[50%] rounded-md" />
          </div>
        ) : (
          <div className="relative mt-12 z-10 flex flex-col items-center justify-center h-full text-center px-4 sm:px-6">
            <motion.h1
              initial={{ y: -100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 120, damping: 12 }}
              className="text-white font-bold text-2xl sm:text-2xl md:text-5xl lg:text-[55px] leading-snug"
            >
              {bannerBefore}
              <span className="text-[#FFAA01]">Career</span>
              {bannerAfter}
            </motion.h1>
            <motion.p
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="mt-4 sm:mt-6 text-sm sm:text-sm md:text-lg lg:text-lg text-gray-200 max-w-xl sm:max-w-2xl md:max-w-3xl leading-relaxed sm:leading-[28px] md:leading-[30px] tracking-[1px] sm:tracking-[1px] md:tracking-[1px]"
            >
              {data?.career_banner_description ?? ""}
            </motion.p>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="min-h-screen bg-white flex flex-col items-center px-4 py-12 ">
        {/* Heading */}
        <div className="text-center max-w-2xl mb-10">
          {isLoading ? (
            <>
              <Skeleton className="h-7 w-64 rounded-md mx-auto mb-4" />
              <Skeleton className="h-3 w-[70%] rounded-md mx-auto" />
            </>
          ) : (
            <>
              <h2 id="what_we" className="" style={{
                  fontSize: "25px",
                  fontWeight: "bold",
                  color: "#333",
                  textAlign: "center",
                  marginBottom: "50px",
                }}>
                {CareerData[0]?.join_team_title?.split(" ")[0]}{" "}
                <span className="text-[#FFAA01]">
                  {CareerData[0]?.join_team_title?.split(" ")[1]}
                </span>{" "}
                {CareerData[0]?.join_team_title?.split(" ").slice(2).join(" ")}
              </h2>
              <p className="text-gray-500 text-sm md:text-base">
                {data?.join_team_description ?? ""}
              </p>
            </>
          )}
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 w-full max-w-6xl mt-5">
          {/* Left cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 lg:col-span-2">
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                <article key={i} className="bg-white shadow-xl rounded-2xl p-6">
                  <Skeleton className="h-5 w-56 rounded-md mb-4" />
                  <Skeleton className="h-3 w-full rounded-md mb-2" />
                  <Skeleton className="h-3 w-[90%] rounded-md mb-6" />
                  <Skeleton className="h-9 w-36 rounded-full" />
                </article>
              ))
              : (
                <>
                  {/* Card 1 */}
                  <motion.article
                    className="bg-white shadow-xl rounded-2xl p-6 flex flex-col justify-between hover:shadow-2xl transition-shadow"
                    variants={cardVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.3 }}
                    custom={0}
                  >
                    <h3 className="font-bold text-lg mb-4">
                      {data?.join_team_details_title1 ?? ""}
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed mb-6">
                      {data?.join_team_details_descriptions1 ?? ""}
                    </p>
                    <motion.a
                      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${data?.career_mail ?? ""}&su=Job%20Application&body=Hello,%20I%20want%20to%20apply.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="bg-[#FFAA01] text-white text-sm px-4 py-2 rounded-full hover:bg-[#e9a00e] transition inline-flex items-center justify-center"
                    >
                      APPLY NOW
                    </motion.a>
                  </motion.article>

                  {/* Card 2 */}
                  <motion.article
                    className="bg-white shadow-xl rounded-2xl p-6 flex flex-col justify-between hover:shadow-2xl transition-shadow"
                    variants={cardVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.3 }}
                    custom={1}
                  >
                    <h3 className="font-bold text-lg mb-4">
                      {data?.join_team_details_title2 ?? ""}
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed mb-6">
                      {data?.join_team_details_descriptions2 ?? ""}
                    </p>
                    <motion.a
                      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${data?.career_mail ?? ""}&su=Job%20Application&body=Hello,%20I%20want%20to%20apply.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="bg-[#FFAA01] text-white text-sm px-4 py-2 rounded-full hover:bg-[#e9a00e] transition inline-flex items-center justify-center"
                    >
                      APPLY NOW
                    </motion.a>
                  </motion.article>

                  {/* Card 3 */}
                  <motion.article
                    className="bg-white shadow-xl rounded-2xl p-6 flex flex-col justify-between hover:shadow-2xl transition-shadow"
                    variants={cardVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.3 }}
                    custom={2}
                  >
                    <h3 className="font-bold text-lg mb-4">
                      {data?.join_team_details_title3 ?? ""}
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed mb-6">
                      {data?.join_team_details_descriptions3 ?? ""}
                    </p>
                    <motion.a
                      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${data?.career_mail ?? ""}&su=Job%20Application&body=Hello,%20I%20want%20to%20apply.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="bg-[#FFAA01] text-white text-sm px-4 py-2 rounded-full hover:bg-[#e9a00e] transition inline-flex items-center justify-center"
                    >
                      APPLY NOW
                    </motion.a>
                  </motion.article>

                  {/* Card 4 */}
                  <motion.article
                    className="bg-white shadow-xl rounded-2xl p-6 flex flex-col justify-between hover:shadow-2xl transition-shadow"
                    variants={cardVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.3 }}
                    custom={3}
                  >
                    <h3 className="font-bold text-lg mb-4">
                      {data?.join_team_details_title4 ?? ""}
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed mb-6">
                      {data?.join_team_details_descriptions4 ?? ""}
                    </p>
                    <motion.a
                      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${data?.career_mail ?? ""}&su=Job%20Application&body=Hello,%20I%20want%20to%20apply.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="bg-[#FFAA01] text-white text-sm px-4 py-2 rounded-full hover:bg-[#e9a00e] transition inline-flex items-center justify-center"
                    >
                      APPLY NOW
                    </motion.a>
                  </motion.article>
                </>
              )}
          </div>

          {/* Right form */}
          <div className="bg-white shadow-md rounded-2xl p-6 flex flex-col gap-4">
            {isLoading ? (
              <>
                <Skeleton className="h-9 w-44 rounded-full" />
                <Skeleton className="h-9 w-full rounded-full" />
                <Skeleton className="h-9 w-full rounded-full" />
                <Skeleton className="h-9 w-full rounded-full" />
                <Skeleton className="h-28 w-full rounded-2xl" />
                <Skeleton className="h-9 w-44 rounded-full" />
              </>
            ) : (
              <>
                <motion.button
                  whileHover={{ scale: 1.05, backgroundColor: "#333" }}
                  className="bg-gray-800 text-white py-2 rounded-full text-sm hover:bg-gray-700"
                >
                  JOIN OUR TEAM
                </motion.button>
                <input
                  type="text"
                  placeholder="NAME"
                  className="w-full bg-gray-100 px-4 py-2 rounded-full outline-none focus:ring-2 focus:ring-[#FFAA01]"
                />
                <input
                  type="email"
                  placeholder="EMAIL"
                  className="w-full bg-gray-100 px-4 py-2 rounded-full outline-none focus:ring-2 focus:ring-[#FFAA01]"
                />
                <input
                  type="text"
                  placeholder="POST NAME"
                  className="w-full bg-gray-100 px-4 py-2 rounded-full outline-none focus:ring-2 focus:ring-[#FFAA01]"
                />
                <textarea
                  placeholder="MESSAGE..."
                  rows="4"
                  className="w-full bg-gray-100 px-4 py-2 rounded-2xl outline-none focus:ring-2 focus:ring-[#FFAA01]"
                ></textarea>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-[#FFAA01] text-white py-2 rounded-full hover:bg-[#e9a00e] transition"
                >
                  SEND APPLICATION
                </motion.button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Build Career section */}
      <section
        className="text-white px-6 md:px-12 lg:px-24 py-15 relative w-full rounded-tl-4xl rounded-tr-4xl bg-cover bg-center overflow-hidden font-['Roboto']"
        style={{
          backgroundImage: !isLoading ? `url(${data?.build_career_image?.[0]?.url ?? ""})` : undefined,
        }}
      >
        <div className="absolute inset-0 bg-black/50 "></div>

        {isLoading ? (
          <div className="relative flex flex-col lg:flex-row items-center gap-10">
            <div className="flex-1 text-center lg:text-left">
              <Skeleton className="h-8 w-72 rounded-md mb-4" />
              <Skeleton className="h-4 w-80 rounded-md" />
            </div>
            <div className="relative flex-1 hidden lg:flex justify-center">
              <Skeleton className="h-4 w-[60%] rounded-md" />
            </div>
          </div>
        ) : (
          <div className="relative flex flex-col lg:flex-row items-center gap-10">
            <div className="flex-1 text-center lg:text-left">
              <h2 className="text-3xl md:text-4xl font-bold leading-snug">
                <span className="text-yellow-400">{buildBefore}</span>
                CAREER
                {buildAfter ?? ""}
              </h2>
              <p className="mt-4 text-lg md:text-xl font-medium lowercase">
                {data?.build_career_Rdescription ?? ""}
              </p>
            </div>
            <div className="relative flex-1 hidden lg:flex justify-center">
              <p className="mt-4 text-sm md:text-base text-gray-300 max-w-md mx-auto lg:mx-0 lowercase">
                {data?.build_career_Ldescription ?? ""}
              </p>
            </div>
          </div>
        )}

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="border border-yellow-400 rounded-4xl p-6 text-center">
                <Skeleton className="h-5 w-40 rounded-md mx-auto mb-3" />
                <Skeleton className="h-3 w-[85%] rounded-md mx-auto" />
              </div>
            ))
            : (
              <>
                <div className="border border-yellow-400 rounded-4xl p-6 text-center hover:bg-yellow-400/10 transition">
                  <h3 className="text-lg font-bold mb-2">
                    {data?.build_career_card1Title ?? ""}
                  </h3>
                  <p className="text-sm text-gray-300 leading-relaxed lowercase">
                    {data?.build_career_card1TDescription ?? ""}
                  </p>
                </div>
                <div className="border border-yellow-400 rounded-4xl p-6 text-center hover:bg-yellow-400/10 transition">
                  <h3 className="text-lg font-bold mb-2">
                    {data?.build_career_card2Title ?? ""}
                  </h3>
                  <p className="text-sm text-gray-300 leading-relaxed lowercase">
                    {data?.build_career_card2TDescription ?? ""}
                  </p>
                </div>
                <div className="border border-yellow-400 rounded-4xl p-6 text-center hover:bg-yellow-400/10 transition">
                  <h3 className="text-lg font-bold mb-2">
                    {data?.build_career_card3Title ?? ""}
                  </h3>
                  <p className="text-sm text-gray-300 leading-relaxed lowercase">
                    {data?.build_career_card3TDescription ?? ""}
                  </p>
                </div>
              </>
            )}
        </div>
      </section>
    </>
  );
}

export default Careerpage;
