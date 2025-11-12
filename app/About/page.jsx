"use client";

import React, { useEffect, useState, useMemo } from "react";
import { FaHeadset, FaShieldAlt, FaTh, FaUserCog, FaLaptopCode, FaGlobe } from "react-icons/fa";
import { CheckCircle } from "lucide-react";
import Image from "next/image";
import GlobalApi from "../_uitils/GlobalApi";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], display: "swap" });

// ✅ small helper for shimmer blocks
const Skeleton = ({ className = "" }) => (
  <div className={`shimmer ${className}`} />
);

function Aboutpage() {
  const [aboutData, setAboutData] = useState([]);
  const [selectedFeature, setSelectedFeature] = useState(null);

  const isLoading = aboutData.length === 0;

  useEffect(() => {
    GlobalApi.getCategory()
      .then((res) => {
        setAboutData(res?.data?.data || []);
        console.log(res?.data?.data);

      })
      .catch((err) => console.error("Error fetching category:", err));
  }, []);

  const features = useMemo(
    () => [
      {
        icon: <FaHeadset className="text-yellow-500 text-3xl" />,
        title: aboutData[0]?.what_we_are_title1 || "Default title",
        description: aboutData[0]?.what_we_are_descriptios1 || "Default description",
      },
      {
        icon: <FaShieldAlt className="text-yellow-500 text-3xl" />,
        title: aboutData[0]?.what_we_are_title2 || "Default title",
        description: aboutData[0]?.what_we_are_descriptios2 || "Default description",
      },
      {
        icon: <FaTh className="text-yellow-500 text-3xl" />,
        title: aboutData[0]?.what_we_are_title3 || "Default title",
        description: aboutData[0]?.what_we_are_descriptios3 || "Default description",
      },
      {
        icon: <FaUserCog className="text-yellow-500 text-3xl" />,
        title: aboutData[0]?.what_we_are_title4 || "Default title",
        description: aboutData[0]?.what_we_are_descriptios4 || "Default description",
      },
      {
        icon: <FaLaptopCode className="text-yellow-500 text-3xl" />,
        title: aboutData[0]?.what_we_are_title5 || "Default title",
        description: aboutData[0]?.what_we_are_descriptios5 || "Default description",
      },
      {
        icon: <FaGlobe className="text-yellow-500 text-3xl" />,
        title: aboutData[0]?.what_we_are_title6 || "Default title",
        description: aboutData[0]?.what_we_are_descriptios6 || "Default description",
      },
    ],
    [aboutData]
  );

  useEffect(() => {
    if (!selectedFeature && features[0]?.title !== "Default title") {
      setSelectedFeature(features[0]);
    }
  }, [features, selectedFeature]);

  const extractSection = (source = {}, baseKeys = ["vision"]) => {
    const keys = Object.keys(source || {});
    const pointPattern = new RegExp(`^(${baseKeys.join("|")})[_-]?poin(t)?\\d+`, "i");
    const titlePattern = new RegExp(`^(${baseKeys.join("|")})[_-]?title`, "i");

    const pointEntries = keys
      .map((k) => [k, source[k]])
      .filter(([k, v]) => pointPattern.test(k) && v)
      .map(([k, v]) => {
        const m = k.match(/(\d+)/);
        const n = m ? parseInt(m[0], 10) : Number.POSITIVE_INFINITY;
        return { key: k, text: v, order: n };
      })
      .sort((a, b) => a.order - b.order);

    const titleKey = keys.find((k) => titlePattern.test(k));
    const title = titleKey ? source[titleKey] : baseKeys[0].toUpperCase();
    const items = pointEntries.map((p) => p.text);
    return { title, items };
  };

  const sections = useMemo(() => {
    const findByBase = (alts) =>
      aboutData.find((item) => {
        if (!item) return false;
        if (item.About_json && typeof item.About_json === "object") {
          const ajKeys = Object.keys(item.About_json).join(" ").toLowerCase();
          if (alts.some((b) => ajKeys.includes(b))) return true;
        }
        const topKeys = Object.keys(item).join(" ").toLowerCase();
        return alts.some((b) => topKeys.includes(b));
      });

    const visionItem = findByBase(["vision"]);
    const visionSource = visionItem?.About_json?.vision || visionItem || {};
    const missionItem = findByBase(["mission", "misstion"]);
    const missionSource = missionItem?.About_json?.mission || missionItem || {};

    const visionSection = extractSection(visionSource, ["vision"]);
    const missionSection = extractSection(missionSource, ["mission", "misstion"]);

    return [
      { key: "vision", title: visionSection.title || "VISION", items: visionSection.items || [] },
      { key: "mission", title: missionSection.title || "MISSION", items: missionSection.items || [] },
    ];
  }, [aboutData]);

  return (
    <>
      <div className={inter.className}>
        {/* Hero Section */}
        <div className="relative w-full h-[550px] sm:h-[500px] md:h-[640px] bg-cover bg-center overflow-hidden">
          {isLoading ? (
            <div className="w-full h-full">
              <Skeleton className="w-full h-full rounded-none" />
              <div className="absolute inset-0 bg-black/30" />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-4">
                <Skeleton className="h-10 w-72 rounded-lg" />
                <Skeleton className="h-4 w-[60%] rounded-md" />
                <Skeleton className="h-4 w-[50%] rounded-md" />
              </div>
            </div>
          ) : (
            <>
              <Image
                src={aboutData[0]?.image?.[0]?.url || "/fallback.jpg"}
                alt={aboutData[0]?.image?.[0]?.name || "About Us Banner"}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 100vw, 1200px"
              />
              <div className="absolute inset-0 bg-black/40"></div>

              <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4 sm:px-6 pt-20">
                <h1 className="text-white font-bold text-3xl sm:text-4xl md:text-5xl lg:text-[55px] leading-snug">
                  {aboutData[0].about_benner_text.split("Us")[0]}
                  <span className="text-[#d48806]">Us</span>
                </h1>
                <p className="mt-4 text-sm sm:text-base md:text-lg lg:text-lg text-gray-200 max-w-xl sm:max-w-2xl md:max-w-3xl leading-relaxed tracking-wide">
                  {aboutData[0]?.about_benner_descriptions || "Fallback description text"}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Features Section */}
        <section
          aria-labelledby="who-we-are"
          className="min-h-screen bg-gray-50 p-6 flex flex-col items-center justify-center"
        >
          <h2
            id="who-we-are"
            className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800 mb-8"
          >
            {aboutData[0]?.what_we_are_mailtitle?.split(" ")[0]}{" "}
            <span className="text-[#FFAA01]">
              {aboutData[0]?.what_we_are_mailtitle?.split(" ")[1]}
            </span>{" "}
            {aboutData[0]?.what_we_are_mailtitle?.split(" ").slice(2).join(" ")}
          </h2>




          <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-[40%_60%] gap-6">
            {/* Features List */}
            <div className="bg-gray-100 rounded-2xl p-6 shadow-md">
              {isLoading ? (
                <ul className="space-y-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <li key={i} className="p-3 rounded-xl">
                      <div className="flex items-center gap-4">
                        <Skeleton className="w-8 h-8 rounded-full" />
                        <Skeleton className="h-4 w-48 rounded-md" />
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="space-y-4">
                  {features.map((feature, index) => (
                    <li
                      key={index}
                      onClick={() => setSelectedFeature(feature)}
                      className={`flex items-center justify-between cursor-pointer p-3 rounded-xl transition-all duration-300 ${selectedFeature?.title === feature.title
                        ? "bg-yellow-100 border-l-4 border-yellow-600"
                        : "hover:bg-gray-200"
                        }`}
                    >
                      <div className="flex items-center gap-4">
                        {feature.icon}
                        <span className="font-semibold text-gray-700 text-sm md:text-base">
                          {feature.title}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Selected Feature */}
            <div className="bg-gray-100 rounded-2xl p-6 shadow-md">
              {isLoading ? (
                <>
                  <div className="flex items-center gap-4 mb-4">
                    <Skeleton className="w-8 h-8 rounded-full" />
                    <Skeleton className="h-5 w-64 rounded-md" />
                  </div>
                  <Skeleton className="h-4 w-full rounded-md mb-2" />
                  <Skeleton className="h-4 w-[90%] rounded-md mb-2" />
                  <Skeleton className="h-4 w-[80%] rounded-md" />
                </>
              ) : (
                selectedFeature && (
                  <>
                    <div className="flex items-center gap-4 mb-4">
                      {selectedFeature.icon}
                      <h2 className="text-xl font-bold text-gray-800">{selectedFeature.title}</h2>
                    </div>
                    <p className="text-gray-600 leading-relaxed">{selectedFeature.description}</p>
                  </>
                )
              )}
            </div>
          </div>
        </section>

        {/* Vision & Mission */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-7xl mx-auto">
          {isLoading
            ? Array.from({ length: 2 }).map((_, i) => (
              <div
                key={i}
                className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow"
              >
                <Skeleton className="h-6 w-40 rounded-md mb-6" />
                <div className="space-y-4">
                  {Array.from({ length: 4 }).map((__, j) => (
                    <div key={j} className="flex items-start gap-3">
                      <Skeleton className="w-6 h-6 rounded-md flex-shrink-0" />
                      <Skeleton className="h-4 w-[85%] rounded-md" />
                    </div>
                  ))}
                </div>
              </div>
            ))
            : sections.map((section, idx) => (
              <div
                key={idx}
                className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow"
              >
                <h3 className="text-xl md:text-2xl font-bold mb-6 text-gray-800">
                  {section.title}
                </h3>
                <ul className="space-y-4">
                  {section.items.length > 0 ? (
                    section.items.map((item, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <CheckCircle className="text-[#FFAA01] w-6 h-6 flex-shrink-0" />
                        <p className="text-gray-700 text-sm md:text-base leading-relaxed">
                          {item}
                        </p>
                      </li>
                    ))
                  ) : (
                    <li className="text-gray-500">No items available</li>
                  )}
                </ul>
              </div>
            ))}
        </div>

        {/* About Bottom Section */}
        <section className="bg-gray-50 py-20 px-4 md:px-8">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-[40%_60%] items-stretch">
            <div className="overflow-hidden shadow-lg rounded-t-3xl md:rounded-tr-none md:rounded-l-3xl">
              {isLoading ? (
                <Skeleton className="w-full h-[300px] md:h-full" />
              ) : (
                <Image
                  src={aboutData[0]?.second_image?.[0]?.url || "/fallback.jpg"}
                  alt={aboutData[0]?.second_image?.[0]?.name || "Business Meeting"}
                  width={800}
                  height={600}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="bg-white shadow-lg p-6 md:p-10 rounded-b-3xl md:rounded-bl-none md:rounded-r-3xl">
              {isLoading ? (
                <>
                  <Skeleton className="h-4 w-full rounded-md mb-2" />
                  <Skeleton className="h-4 w-[95%] rounded-md mb-2" />
                  <Skeleton className="h-4 w-[85%] rounded-md" />
                </>
              ) : (
                <p className="text-gray-700 text-sm md:text-base leading-relaxed">
                  {aboutData[0]?.second_descriptions || "Fallback description text"}
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

export default Aboutpage;
