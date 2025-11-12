"use client";
import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import GlobalApi from "../_uitils/GlobalApi";
import { CheckCircle } from "lucide-react";

/* tiny helper for shimmer blocks */
const Skeleton = ({ className = "" }) => <div className={`shimmer ${className}`} />;

/* Helpers (kept from your file) */
const getImageUrl = (imgArray) => {
  const img = Array.isArray(imgArray) ? imgArray[0] : imgArray;
  if (!img) return "/Assets/fallback.jpg";
  if (typeof img === "string") return img;
  return (
    img.url ||
    img.attributes?.url ||
    img.formats?.thumbnail?.url ||
    img.attributes?.formats?.thumbnail?.url ||
    img.attributes?.formats?.small?.url ||
    img.attributes?.formats?.medium?.url ||
    img.attributes?.formats?.large?.url ||
    "/Assets/fallback.jpg"
  );
};

const buildServicesFromCMS = (raw) => {
  if (!raw) return [];
  const takePoints = (index) => {
    const points = [];
    let i = 1;
    while (raw[`what_we_offer_points_${index}_${i}`]) {
      points.push(raw[`what_we_offer_points_${index}_${i}`]);
      i++;
      if (i > 10) break;
    }
    return points;
  };
  return [1, 2, 3, 4].map((n) => ({
    id: raw[`what_we_offer_id${n}`] || `service-${n}`,
    title: raw[`what_we_offer_subtitle${n}`] || `Service ${n}`,
    description: raw[`what_we_offer_description${n}`] || "",
    points: takePoints(n),
    image: getImageUrl(raw[`what_we_offer_img${n}`]),
    icon: raw[`what_we_offer_icon${n}`] || "",
  }));
};

const collectPoints = (raw, prefix, max = 20) => {
  if (!raw) return [];
  const points = [];
  for (let i = 1; i <= max; i++) {
    const key = `${prefix}_point${i}`;
    if (!Object.prototype.hasOwnProperty.call(raw, key)) break;
    const val = raw[key];
    if (val) points.push(val);
    else break;
  }
  return points;
};

function Servicespage() {
  const [ServiceData, setServiceData] = useState([]);
  const isLoading = ServiceData.length === 0;

  useEffect(() => {
    GlobalApi.getServiceData()
      .then((res) => setServiceData(res?.data?.data || []))
      .catch((err) => console.error("Error fetching category:", err));
      
      
  }, []);

  const cmsRaw = ServiceData?.[0];
  const servicesFromCMS = buildServicesFromCMS(cmsRaw);

  const [active, setActive] = useState(servicesFromCMS?.[0]?.id || null);
  useEffect(() => {
    if (servicesFromCMS && servicesFromCMS.length > 0) {
      setActive((prev) => prev || servicesFromCMS[0].id);
    }
  }, [ServiceData]);

  const activeService =
    servicesFromCMS.find((s) => s.id === active) || servicesFromCMS[0] || {
      title: "",
      description: "",
      points: [],
      image: "/Assets/fallback.jpg",
      id: null,
    };

  const sections = useMemo(() => {
    if (!cmsRaw) return [];
    const approachTitle = cmsRaw?.approach_title || "OUR APPROACH";
    const differenceTitle = cmsRaw?.difference_title || "OUR DIFFERENCE";
    const approachPoints = collectPoints(cmsRaw, "approach", 20);
    const differencePoints = collectPoints(cmsRaw, "difference", 20);
    return [
      { title: approachTitle, items: approachPoints },
      { title: differenceTitle, items: differencePoints },
    ];
  }, [cmsRaw]);

  return (
    <>
      {/* Hero Section */}
      {(
        <div
          className="relative w-full h-[550px] sm:h-[500px] md:h-[640px] bg-cover bg-center overflow-hidden"
          style={{
            backgroundImage: !isLoading
              ? `url(${ServiceData[0]?.service_image?.[0]?.url || "/fallback.jpg"})`
              : undefined,
          }}
        >
          <div className="absolute inset-0 bg-black/40"></div>

          {isLoading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-4">
              <Skeleton className="h-10 w-64 rounded-lg" />
              <Skeleton className="h-4 w-[60%] rounded-md" />
              <Skeleton className="h-4 w-[50%] rounded-md" />
            </div>
          ) : (
            <div className="relative mt-15 z-10 flex flex-col items-center justify-center h-full text-center px-4 sm:px-6">
              <motion.h1
                initial={{ y: -100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 120, damping: 12 }}
                className="text-white font-bold text-3xl sm:text-4xl md:text-5xl lg:text-[55px] leading-snug"
              >
                {ServiceData[0]?.service_title}
              </motion.h1>
              <motion.p
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.8 }}
                className="mt-4 text-sm sm:text-base md:text-lg lg:text-lg text-gray-200 max-w-xl sm:max-w-2xl md:max-w-3xl leading-relaxed sm:leading-[28px] md:leading-[30px] tracking-[1px] sm:tracking-[1.2px] md:tracking-[1.5px]"
              >
                {ServiceData[0]?.service_description}
              </motion.p>
            </div>
          )}
        </div>
      )}

      {/* Services Section */}
      <section className="bg-white py-12 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 id="what_we" className="" style={{ fontSize: "25px", fontWeight: "bold", color: "#333", textAlign: "center", marginBottom: "50px" }}>
            {ServiceData[0]?.what_we_offer_title?.split(" ")[0]}{" "}
            <span className="text-[#FFAA01]">
              {ServiceData[0]?.what_we_offer_title?.split(" ")[1]}
            </span>{" "}
            {ServiceData[0]?.what_we_offer_title?.split(" ").slice(2).join(" ")}
          </h2>

          {/* Tabs (shimmer) */}
          {isLoading ? (
            <div className="flex justify-center mb-10 sm:mb-16 md:mb-20 px-2 sm:px-4">
              <div className="flex gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-32 rounded-full" />
                ))}
              </div>
            </div>
          ) : (
            <div className="flex justify-center mb-10 sm:mb-16 md:mb-20 px-2 sm:px-4">
              <div className="relative grid grid-cols-2 gap-3 sm:flex sm:flex-nowrap sm:bg-gray-100 rounded-full p-1 sm:p-2">
                {servicesFromCMS.map((service) => {
                  const isActive = active === service.id;
                  return (
                    <button
                      key={service.id}
                      onClick={() => setActive(service.id)}
                      className={`relative flex items-center justify-center sm:justify-start gap-1 sm:gap-2
                        px-3 py-2 sm:px-5 sm:py-3 
                        text-sm sm:text-base md:text-lg
                        rounded-full font-medium transition-colors duration-300
                        ${isActive ? "text-black" : "text-gray-700 hover:text-yellow-500"}`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="active-pill"
                          className="absolute inset-0 bg-white rounded-full shadow-md"
                          transition={{ type: "spring", stiffness: 500, damping: 40 }}
                        />
                      )}
                      <span className="relative z-10 text-yellow-500 text-lg sm:text-xl">
                        {service.icon}
                      </span>
                      <span className="relative z-10">{service.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Content card + image */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
            {/* Left text */}
            {isLoading ? (
              <div className="flex flex-col justify-start min-h-[400px]">
                <Skeleton className="h-6 w-56 rounded-md mb-4" />
                <Skeleton className="h-4 w-full rounded-md mb-2" />
                <Skeleton className="h-4 w-[90%] rounded-md mb-6" />
                <ul className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <Skeleton className="h-4 w-[80%] rounded-md" />
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="flex flex-col justify-start min-h-[400px]">
                <h3 className="text-2xl font-semibold mb-4">{activeService.title}</h3>
                <p className="text-gray-600 mb-6">{activeService.description}</p>
                <ul className="space-y-3">
                  {activeService.points.map((point, index) => (
                    <li key={index} className="flex items-center gap-2 text-gray-800">
                      ✅ {point}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Right image */}
            {isLoading ? (
              <div className="rounded-2xl overflow-hidden shadow-lg">
                <Skeleton className="w-[650px] h-[400px] rounded-none" />
              </div>
            ) : (
              <motion.div
                key={activeService.id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.4 }}
                className="rounded-2xl overflow-hidden shadow-lg"
              >
                <img
                  src={activeService.image}
                  alt={activeService.title}
                  width={650}
                  height={400}
                  className="w-[650px] h-[400px] object-cover"
                />
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* Why choose our services (CMS driven) */}
      <section className="bg-gray-100 py-15 pb-30 px-4 md:px-8">
        <div className="max-w-7xl mx-auto text-center mb-12">
          <h2 style={{ fontSize: "25px" }} className="md:text-4xl font-bold text-gray-800 uppercase">
            why choose <span className="text-[#FFAA01]">our</span> services
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-7xl mx-auto">
          {(isLoading ? Array.from({ length: 2 }) : sections).map((section, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              {isLoading ? (
                <>
                  <Skeleton className="h-6 w-48 rounded-md mb-6" />
                  <div className="space-y-4">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <div key={j} className="flex items-start gap-3">
                        <Skeleton className="w-6 h-6 rounded-md flex-shrink-0" />
                        <Skeleton className="h-4 w-[85%] rounded-md" />
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-xl md:text-2xl font-bold mb-6 text-gray-800">{section.title}</h3>
                  <ul className="space-y-4">
                    {section.items.length > 0 ? (
                      section.items.map((item, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle className="text-[#FFAA01] w-6 h-6 flex-shrink-0" />
                          <p className="text-gray-700 text-sm md:text-base leading-relaxed">{item}</p>
                        </li>
                      ))
                    ) : (
                      <li className="text-gray-600">No items available at the moment.</li>
                    )}
                  </ul>
                </>
              )}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export default Servicespage;
