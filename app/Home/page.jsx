"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHeadset,
  faShieldAlt,
  faThLarge,
  faClipboardList,
  faWindowRestore,
  faGlobe,
  faCloud,
} from "@fortawesome/free-solid-svg-icons";

import Image from "next/image";
import GlobalApi from "../_uitils/GlobalApi";
import { ToastContainer, toast } from "react-toastify";

const iconMap = {
  faHeadset,
  faShieldAlt,
  faThLarge,
  faClipboardList,
  faWindowRestore,
  faGlobe,
  faCloud,
};

// shimmer block (no style changes)
const Skeleton = ({ className = "" }) => <div className={`shimmer ${className}`} />;

// returns a trimmed string or null if empty/invalid
const safeSrc = (u) => (typeof u === "string" && u.trim() ? u.trim() : null);

// small helpers
const splitWords = (str) => (typeof str === "string" ? str.trim().split(/\s+/) : []);
const splitBy = (str, sep) => (typeof str === "string" ? str.split(sep) : []);

function Homepage() {

  const contactRef = useRef(null);

  const scrollToContact = () => {
    contactRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };


  const [HomeData, setHomeData] = useState([]);

  useEffect(() => {
    GlobalApi.getHomeData()
      .then((res) => {
        setHomeData(res?.data?.data ?? []);
        console.log(res?.data?.data ?? []);
      })
      .catch((err) => {
        console.error("Error fetching category:", err);
      });
  }, []);

  // short alias for first record
  const hd = HomeData?.[0] ?? null;
  const isLoading = !hd;

  // slides
  const slides = useMemo(() => {
    const data = hd ?? {};
    if (!data || Object.keys(data).length === 0) return [];
    const suffixes = new Set();
    Object.keys(data).forEach((key) => {
      const m = key.match(/(?:title|second_title|subtitle)[_-]?(\d+)$/i);
      if (m && m[1]) suffixes.add(Number(m[1]));
    });
    const maxIndex = suffixes.size ? Math.max(...Array.from(suffixes)) : 0;
    if (!maxIndex) return [];
    const list = [];
    for (let i = 1; i <= maxIndex; i++) {
      const t = (data[`title_${i}`] ?? data[`title${i}`] ?? "").toString().trim();
      const t2 =
        (data[`second_title_${i}`] ??
          data[`second_title${i}`] ??
          data[`secondTitle_${i}`] ??
          "").toString().trim();
      const sub = (data[`subtitle_${i}`] ?? data[`subtitle${i}`] ?? "").toString().trim();
      if (!t && !t2 && !sub) continue;
      list.push({
        title1: t,
        title2: t2,
        subtitle1: sub,
      });
    }
    return list;
  }, [hd]);

  // carousel state & rotation
  const [index, setIndex] = useState(0);
  useEffect(() => {
    setIndex(0);
  }, [slides.length]);

  useEffect(() => {
    if (!slides || slides.length === 0) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[index] ?? null;

  // -------------------------------------home about--------------------------------------------------

  const [openModal, setOpenModal] = useState(null);
  const [animate, setAnimate] = useState(false);
  const openPopup = (service) => {
    setOpenModal(service);
    setTimeout(() => setAnimate(true), 10);
  };
  const closePopup = () => {
    setAnimate(false);
    setTimeout(() => setOpenModal(null), 300);
  };

  // get to know us
  const servicesFromStrapi = useMemo(() => {
    const data = hd ?? {};
    if (!data || Object.keys(data).length === 0) return [];

    const suffixes = new Set();
    Object.keys(data).forEach((k) => {
      const m = k.match(/get_to_know_(?:title|description|icon)[_-]?(\d+)$/i);
      if (m && m[1]) suffixes.add(Number(m[1]));
    });

    const maxIndex = suffixes.size ? Math.max(...Array.from(suffixes)) : 0;
    if (!maxIndex) return [];

    const list = [];
    for (let i = 1; i <= maxIndex; i++) {
      const title =
        (data[`get_to_know_title_${i}`] ?? data[`get_to_know_title${i}`] ?? "").toString().trim();
      const desc =
        (data[`get_to_know_description_${i}`] ??
          data[`get_to_know_description${i}`] ??
          "").toString().trim();
      const iconName =
        (data[`get_to_know_icon_${i}`] ?? data[`get_to_know_icon${i}`] ?? "").toString().trim();
      if (!title && !desc && !iconName) continue;
      const iconObj = iconMap[iconName] ?? faGlobe;
      list.push({
        id: i,
        icon: iconObj,
        title: title,
        description: desc,
      });
    }

    return list;
  }, [hd]);

  // email form
  const [formState, setFormState] = useState({
    name: "",
    subject: "",
    email: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formState.name || !formState.email || !formState.message) {
      toast.error("Please fill name, email and message.");
      return;
    }

    // setSubmitting(true);
    // try {
    //   const res = await fetch("/api/send-inquiry", {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify({
    //       name: formState.name,
    //       email: formState.email,
    //       subject: formState.subject,
    //       message: formState.message,
    //     }),
    //   });

    //   if (!res.ok) {
    //     const err = await res.json().catch(() => ({ message: "Unknown error" }));
    //     throw new Error(err.message || "Failed to send inquiry");
    //   }

    //   toast.success("Message sent successfully!");
    //   setFormState({ name: "", subject: "", email: "", message: "" });
    // } catch (err) {
    //   console.error("Send inquiry error:", err);
    //   toast.error("Failed to send. Try again later.");
    // } finally {
    //   setSubmitting(false);
    // }


    setSubmitting(true);
    try {
      // (optional) add a default subject so Strapi never gets empty strings
      const payload = {
        name: formState.name.trim(),
        email: formState.email.trim(),
        subject: (formState.subject || "Website inquiry").trim(),
        message: formState.message.trim(),
      };

      await GlobalApi.sendInquiry(payload); // ← use the helper you exported

      toast.success("Message sent successfully!");
      setFormState({ name: "", subject: "", email: "", message: "" });
    } catch (err) {
      console.error("Send inquiry error:", err);
      toast.error("Failed to send. Try again later.");
    } finally {
      setSubmitting(false);
    }

  }



  return (
    <>
      {/* Home */}
      <div className="relative w-screen h-screen overflow-hidden">
        {/* Background Video — only render if URL is valid */}
        {(() => {
          const mediaUrl = safeSrc(hd?.home_media?.[0]?.url);
          if (!mediaUrl) return null;
          return (
            <video
              src={mediaUrl}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              className="absolute top-0 left-0 w-full h-full object-cover -z-10 aspect-video pointer-events-none"
              aria-hidden="true"
            />
          );
        })()}
        <div className="absolute inset-0 bg-black/50"></div>

        {/* Centered text — above overlay */}
        <div className="relative z-20 flex flex-col items-center justify-center h-full text-center px-4">
          <AnimatePresence mode="wait">
            {current && (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.8 }}
              >
                {/* Main Heading */}
                <h1 className="font-bold text-white drop-shadow-md mt-20 sm:mt-28 text-3xl sm:text-4xl md:text-5xl lg:text-[55px]">
                  <span className="text-white">{current.title1}</span>{" "}
                  <span className="text-[#FFAA01]">{current.title2}</span>
                </h1>

                {/* Subtitle */}
                <p className="mt-4 text-gray-300 text-sm sm:text-base md:text-lg max-w-md sm:max-w-xl md:max-w-2xl mx-auto leading-relaxed">
                  {current.subtitle1}
                </p>

                {/* Button */}
                <div className="mt-8">
                  <motion.a
                    onClick={scrollToContact}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3, duration: 0.5 }}
                    className="inline-block bg-[#FFAA01]/80 text-white px-6 py-2 rounded-full font-bold cursor-pointer shadow-md hover:bg-[#ffaa01]"
                  >
                    Contact
                  </motion.a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* -----------------------------------------Home About------------------------------------------------------------------------- */}

      {hd && (
        <div style={{ padding: "60px 20px", backgroundColor: "#F3F1EE" }}>
          <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
            <h2
              style={{
                fontSize: "25px",
                fontWeight: "bold",
                fontFamily: "'Roboto', sans-serif",
                color: "#333",
                textAlign: "center",
              }}
            >
              {hd?.get_to_know ?? "GET TO KNOW US"}
              <span style={{ color: "#FFAA01" }}>{" KNOW"}</span>
              <div className="mt-2 w-20 h-[2px] bg-gray-300 mx-auto"></div>
            </h2>
          </div>

          <div style={{ padding: "60px 20px", backgroundColor: "#F3F1EE" }}>
            <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                  gap: "30px",
                  textAlign: "center",
                  paddingTop: "20px",
                }}
              >
                {servicesFromStrapi.map((service) => (
                  <div
                    key={service.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => openPopup(service)}
                    onKeyDown={(e) => e.key === "Enter" && openPopup(service)}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      cursor: "pointer",
                    }}
                  >
                    <FontAwesomeIcon
                      className="service-icon"
                      icon={service.icon}
                      style={{
                        width: 55,
                        height: 55,
                        color: "#FFAA01",
                        transition: "transform 0.3s ease",
                      }}
                    />
                    <div
                      style={{
                        fontSize: 13,
                        marginTop: 10,
                        fontFamily: "'Roboto', sans-serif",
                        letterSpacing: "2px",
                      }}
                    >
                      {service.title}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Popup with Animation (unchanged styles) */}
            {openModal && (
              <div
                style={{
                  position: "fixed",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  zIndex: 9999,
                  background: "rgba(255, 255, 255, 0.1)",
                  backdropFilter: "blur(2px)",
                  WebkitBackdropFilter: "blur(2px)",
                }}
                onClick={closePopup}
              >
                <div
                  style={{
                    background: "rgba(255, 255, 255, 0.9)",
                    padding: "30px",
                    borderRadius: "12px",
                    maxWidth: "500px",
                    width: "90%",
                    textAlign: "center",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
                    border: "1px solid rgba(255, 255, 255, 0.3)",
                    position: "relative",
                    transform: animate ? "scale(1)" : "scale(0.7)",
                    opacity: animate ? 1 : 0,
                    transition: "all 0.3s ease-in-out",
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <h2 style={{ marginBottom: "15px" }}>{openModal.title}</h2>
                  <p style={{ fontSize: "15px", color: "#555" }}>{openModal.description}</p>
                  <button
                    onClick={closePopup}
                    style={{
                      marginTop: "20px",
                      background: "#FFAA01",
                      border: "none",
                      padding: "10px 20px",
                      color: "#fff",
                      borderRadius: "8px",
                      cursor: "pointer",
                    }}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Service */}
      {hd && (
        <div style={{ padding: "60px 20px", backgroundColor: "#f9f9f9" }}>
          <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
            {(() => {
              const parts = splitBy(hd?.mobilityApplication ?? "", " & ");
              const left = parts[0] ?? "";
              const right = parts[1] ?? "";
              return (
                <h2 style={{ fontSize: "30px", fontWeight: "650", color: "#333", letterSpacing: "2px" }}>
                  {left} <br />
                  {right && <> & {right}</>}
                </h2>
              );
            })()}

            <div className="flex flex-col lg:flex-row gap-6 mt-10">
              {/* Left Content */}
              <div className="flex-1 p-3 rounded-lg">
                <p className="text-[14px] leading-7 font-roboto text-[#313131] tracking-wider ">
                  {hd?.mobilityApplication_description}
                </p>
              </div>

              {/* Right Content */}
              <div className="flex-1 p-5 rounded-lg">
                <div className="flex flex-col gap-4">
                  {/* ASP.NET Bar */}
                  <div className="accordion">
                    <input type="checkbox" id="bar1" hidden />
                    <label htmlFor="bar1" className="accordion-label">
                      <span style={{ color: "#FFAA01", fontSize: "23px" }} className="num">
                        01
                      </span>
                      <span style={{ fontSize: "20px" }} className="title">
                        {" "}
                        {hd?.mobilityApplication_title1}
                      </span>
                      <i className="fa-solid fa-angle-down arrow"></i>
                    </label>
                    <div className="content">
                      <p>{hd?.mobilityApplication_content1}</p>
                    </div>
                  </div>

                  {/* Android Bar */}
                  <div className="accordion">
                    <input type="checkbox" id="bar2" hidden />
                    <label htmlFor="bar2" className="accordion-label">
                      <span style={{ color: "#FFAA01", fontSize: "23px" }} className="num">
                        02
                      </span>
                      <span style={{ fontSize: "20px" }} className="title">
                        {hd?.mobilityApplication_title2}
                      </span>
                      <i className="fa-solid fa-angle-down arrow"></i>
                    </label>
                    <div className="content">
                      <p>{hd?.mobilityApplication_content2}</p>
                    </div>
                  </div>

                  {/* Java Bar */}
                  <div className="accordion">
                    <input type="checkbox" id="bar3" hidden />
                    <label htmlFor="bar3" className="accordion-label">
                      <span style={{ color: "#FFAA01", fontSize: "23px" }} className="num">
                        03
                      </span>
                      <span style={{ fontSize: "20px" }} className="title">
                        {hd?.mobilityApplication_title3}
                      </span>
                      <i className="fa-solid fa-angle-down arrow"></i>
                    </label>
                    <div className="content">
                      <p>{hd?.mobilityApplication_content3}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* parallax */}
      {hd && (
        <div
          style={{
            backgroundImage: (() => {
              const url = safeSrc(hd?.mission_vission?.[0]?.url);
              return url
                ? `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${url})`
                : undefined;
            })(),
            minHeight: "392px",
            backgroundAttachment: "fixed",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            backgroundSize: "cover",
            position: "relative",
            color: "white",
            display: "flex",
            alignItems: "center",
            textAlign: "left",
          }}
        >
          <div style={{ maxWidth: "1190px", margin: "0 auto" }} className="parallax-content flex-1 p-7">
            <motion.h2
              initial={{ opacity: 0, x: -100 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: false, amount: 0.3 }}
              style={{
                fontSize: "1.875rem",
                fontWeight: "bold",
                color: "white",
                marginBottom: "1rem",
              }}
            >
              {hd?.mission_visstion_titleText}
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, x: 100 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 1 }}
              viewport={{ once: false, amount: 0.3 }}
              style={{
                color: "white",
                lineHeight: "1.625rem",
              }}
            >
              {hd?.mission_vission_description}
            </motion.p>
          </div>
        </div>
      )}

      {/* WHAT WE DO */}
      {hd && (
        <div style={{ padding: "60px 20px", backgroundColor: "#F3F1EE" }}>
          <div style={{ maxWidth: "1200px", margin: "0 auto", marginTop: "5px" }}>
            <h2
              style={{
                fontSize: "25px",
                fontWeight: "bold",
                fontFamily: "'Roboto', sans-serif",
                color: "#333",
                textAlign: "center",
              }}
            >
              WHAT<span style={{ color: "#FFAA01" }}> WE</span> DO
            </h2>
            <p
              style={{
                fontSize: "14px",
                color: "#313131",
                textAlign: "center",
                marginTop: "40px",
                letterSpacing: "1px",
                lineHeight: "1.8",
              }}
            >
              {hd?.mission_vission_description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6 px-4 sm:px-8 lg:px-16 mt-10">
              {[1, 2, 3, 4].map((n, i) => (
                <motion.div
                  key={n}
                  className="bg-white rounded-xl shadow-md p-5 flex flex-col gap-2 h-auto"
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.1 * (i + 1) }}
                  viewport={{ once: false }}
                >
                  <h3 className="text-lg font-bold text-gray-800 pb-1">
                    {hd?.[`whatWeDo_title_${n}`]}
                  </h3>
                  <p className="text-sm text-gray-600 pb-2">
                    {hd?.[`whatWeDo_content_${n}`]}
                  </p>
                </motion.div>
              ))}
            </div>

          </div>
        </div>
      )}

      {/* Clients */}
      {hd && (
        <div style={{ padding: "60px 20px", backgroundColor: "#EAEAEA" }}>
          <div style={{ maxWidth: "1200px", margin: "0 auto", marginTop: "5px" }}>
            <h2 className="text-2xl font-bold text-[#333] text-center">
              {hd?.client_title ? (
                (() => {
                  const words = splitWords(hd.client_title);
                  const first = words[0] ?? "";
                  const second = words[1] ?? "";
                  const rest = words.slice(2).join(" ");
                  return (
                    <>
                      {first} <span className="text-[#FFAA01]">{second}</span> {rest}
                    </>
                  );
                })()
              ) : (
                "Loading..."
              )}
            </h2>
          </div>

          {/* Grid Layout with Manual Buttons */}
          <div className="relative mt-20 pb-2">
            {/* Left Button */}
            <motion.button
              onClick={() =>
                document.getElementById("logoScroll")?.scrollBy({ left: -300, behavior: "smooth" })
              }
              style={{
                position: "absolute",
                left: "20px",
                top: "50%",
                transform: "translateY(-50%)",
                zIndex: 10,
                background: "rgba(0,0,0,0.2)",
                border: "none",
                borderRadius: "50%",
                padding: "10px",
                cursor: "pointer",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              aria-label="scroll left"
            >
              <ChevronLeft size={28} />
            </motion.button>

            {/* Scrollable Row */}
            <div
              id="logoScroll"
              className="flex space-x-7 overflow-x-auto scrollbar-hide scroll-smooth px-12 pb-5"
              style={{ scrollBehavior: "smooth" }}
            >
              {Array.from({ length: 9 }).map((_, i) => {
                const url = safeSrc(hd?.[`clinet_image${i + 1}`]?.[0]?.url);
                return (
                  <div
                    key={i}
                    className="backdrop-blur-md bg-white/20 border border-white/30 shadow-lg rounded-xl p-4 w-40 h-28 flex items-center justify-center flex-shrink-0"
                  >
                    {url ? (
                      <img src={url} alt={`Client ${i + 1}`} className="max-h-16 object-contain" />
                    ) : (
                      <div className="shimmer w-full h-full rounded-md" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right Button */}
            <motion.button
              onClick={() =>
                document.getElementById("logoScroll")?.scrollBy({ left: 300, behavior: "smooth" })
              }
              style={{
                position: "absolute",
                right: "20px",
                top: "50%",
                transform: "translateY(-50%)",
                zIndex: 10,
                background: "rgba(0,0,0,0.2)",
                border: "none",
                borderRadius: "50%",
                padding: "10px",
                cursor: "pointer",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              aria-label="scroll right"
            >
              <ChevronRight size={28} />
            </motion.button>
          </div>

          <div
            style={{
              maxWidth: "1200px",
              margin: "0 auto",
              marginTop: "40px",
              backgroundColor: "EAEAEA",
            }}
          >
            <p
              style={{
                fontSize: "14px",
                color: "#313131",
                textAlign: "center",
                marginTop: "40px",
                letterSpacing: "1px",
                lineHeight: "1.8",
              }}
            >
              {hd?.client__description}
            </p>
          </div>
        </div>
      )}

      {/* Partner parallax */}
      {hd && (
        <div
          className="parallax2"
          style={{
            backgroundImage: (() => {
              const url = safeSrc(hd?.partner?.[0]?.url);
              return url ? `url(${url})` : undefined;
            })(),
            minHeight: "392px",
            backgroundAttachment: "fixed",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            backgroundSize: "cover",
            position: "relative",
            color: "white",
            display: "flex",
            alignItems: "center",
            textAlign: "left",
          }}
        >
          <div style={{ maxWidth: "1190px", margin: "0 auto" }} className="parallax-content2 flex-1 p-7">
            <div style={{ maxWidth: "1200px", margin: "0 auto", marginTop: "10px" }}>
              {/* Heading */}
              <motion.h2
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.2 }}
                variants={{
                  hidden: { opacity: 0, y: -50 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.8 } },
                }}
                style={{
                  fontSize: "29px",
                  fontWeight: "bold",
                  color: "#FFF",
                  textAlign: "center",
                  marginBottom: "30px",
                }}
              >
                TECHNOLOGY
                <span style={{ color: "#FFAA01" }}> PARTNER</span>
              </motion.h2>

              {/* Paragraph */}
              <motion.p
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.2 }}
                variants={{
                  hidden: { opacity: 0, y: 50 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.8 } },
                }}
                style={{
                  fontSize: "14px",
                  color: "#FFF",
                  textAlign: "center",
                  letterSpacing: "1px",
                  lineHeight: "1.8",
                  paddingBottom: "60px",
                }}
              >
                {hd?.partner_description}
              </motion.p>

              {/* Cards */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  flexWrap: "wrap",
                  marginBottom: "50px",
                  gap: "20px",
                }}
              >
                {[1, 2, 3, 4, 5].map((n, i) => {
                  const url = safeSrc(hd?.[`partner_image${i + 1}`]?.[0]?.url);
                  return (
                    <motion.div
                      key={i}
                      className="backdrop-blur-md bg-white/20 border border-white/30 shadow-lg"
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: false, amount: 0.2 }}
                      variants={{
                        hidden: { opacity: 0, y: 50 },
                        visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
                      }}
                      whileHover={{ scale: 1.05 }}
                      style={{
                        borderRadius: "10px",
                        padding: "20px",
                        width: "200px",
                        textAlign: "center",
                      }}
                    >
                      {url ? (
                        <motion.img
                          src={url}
                          alt={`Card ${i + 1}`}
                          style={{
                            width: "100px",
                            height: "100px",
                            objectFit: "contain",
                            margin: "0 auto 15px auto",
                          }}
                          initial={{ scale: 0.8, opacity: 0 }}
                          whileInView={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.5 }}
                          viewport={{ once: false }}
                        />
                      ) : (
                        <div className="shimmer w-[100px] h-[100px] rounded-md mx-auto" />
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* web Application */}
      {hd && (
        <div style={{ padding: "60px 20px", backgroundColor: "#f9f9f9" }}>
          <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
            <h2 style={{ fontSize: "34px", fontWeight: "600", color: "#333", letterSpacing: "2px" }}>
              {hd?.Web_section}
            </h2>

            <div className="flex flex-col lg:flex-row gap-9 mt-10">
              {/* Left Content */}
              <div className="flex-1 p-3 rounded-lg">
                <p className="text-[14px] leading-7  text-[#313131] tracking-wider ">
                  {hd?.Web_section_description}
                </p>
              </div>

              {/* Right Content */}
              <div className="flex-1 p-5 rounded-lg">
                <div className="flex flex-col gap-4">
                  {(() => {
                    const url = safeSrc(hd?.Web_side_image?.[0]?.url);
                    return url ? <img src={url} alt="Web side" /> : <Skeleton className="h-64 w-full rounded-md" />;
                  })()}
                </div>
              </div>
            </div>
          </div>

          {/* Graph Representation */}
          <div className="w-full max-w-2xl mx-auto space-y-6 mt-11">
            {[1, 2, 3, 4, 5].map((n) => {
              const url = safeSrc(hd?.[`web_image${n}`]?.[0]?.url);
              const value = Number(hd?.[`web_value${n}`]) || 0;
              return (
                <div key={n} className="flex items-center gap-4">
                  {url ? (
                    <Image src={url} alt={`Skill ${n}`} width={40} height={40} />
                  ) : (
                    <div className="shimmer h-10 w-10 rounded-md" />
                  )}
                  <div className="flex-1 relative">
                    <div className="w-full bg-gray-200 rounded-full h-4">
                      <div
                        className="bg-yellow-400 h-4 rounded-full transition-all duration-700"
                        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
                      ></div>
                    </div>
                    <span className="absolute right-2 top-[-22px] text-sm font-bold text-gray-700">
                      {Math.max(0, Math.min(100, value))}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ------------------------------------------Home contact---------------------------------------------------- */}

      {hd && (
        <div
          ref={contactRef}
          style={{
            backgroundImage: (() => {
              const url = safeSrc(hd?.contact_img?.[0]?.url);
              return url ? `url(${url})` : undefined;
            })(),
            backgroundSize: "cover",
            backgroundPosition: "center",
            minHeight: "100vh",
            width: "100%",
            position: "relative",
          }}
        >
          {/* Overlay */}
          <div
            style={{
              backgroundColor: "rgba(87, 58, 22, 0.3)",
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
            }}
          />

          <div
            style={{
              position: "relative",
              zIndex: 2,
              textAlign: "center",
              width: "100%",
              maxWidth: "1200px",
              margin: "0 auto",
              padding: "60px 20px",
            }}
          >
            <h2 style={{ fontSize: "25px", fontWeight: "bold", color: "#FFFF", marginBottom: "20px" }}>
              CONTACT US<span style={{ color: "#FFAA01" }}> FOR ANY</span> ENQUIRIES
            </h2>

            <p
              style={{
                fontSize: "14px",
                color: "#FFFF",
                letterSpacing: "1px",
                lineHeight: "1.8",
                margin: 0,
              }}
            >
              {hd?.contact_description}
            </p>

            <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
              <div className="flex flex-col lg:flex-row gap-9 mt-10">
                {/* Left Content */}
                <div className="flex-1 p-3 rounded-lg">
                  <div style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
                    <h2
                      style={{ display: "flex", alignItems: "center", gap: "15px", fontSize: "16px", color: "#FFFF" }}
                    >
                      <i className="fa-solid fa-envelope" style={{ color: "#DA9E27" }}></i>
                      {hd?.contact_mail}
                    </h2>

                    <h2
                      style={{ display: "flex", alignItems: "center", gap: "15px", fontSize: "16px", color: "#FFFF" }}
                    >
                      <i className="fa-solid fa-phone" style={{ color: "#DA9E27" }}></i>
                      {hd?.contact_number}
                    </h2>

                    <h2
                      style={{ display: "flex", alignItems: "center", gap: "15px", fontSize: "16px", color: "#FFFF" }}
                    >
                      <i className="fa-solid fa-location-dot" style={{ color: "#DA9E27" }}></i>
                      {hd?.contact_locations}
                    </h2>
                  </div>
                </div>

                {/* Right Content */}
                <div className="flex-1 p-5 rounded-lg">
                  <div className="bg-white/20 rounded-xl p-6 flex flex-col space-y-4">
                    <form onSubmit={handleSubmit} className="space-y-5" aria-label="Contact form">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          name="name"
                          placeholder="Name"
                          className="w-full p-3 border border-gray-200 rounded-md bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#FFAA01]"
                          required
                          value={formState.name}
                          onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                        />
                        <input
                          type="text"
                          name="subject"
                          placeholder="Subject"
                          className="w-full p-3 border border-gray-200 rounded-md bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#FFAA01]"
                          value={formState.subject}
                          onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                        />
                      </div>
                      <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        className="w-full p-3 border border-gray-200 rounded-md bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#FFAA01]"
                        required
                        value={formState.email}
                        onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      />
                      <textarea
                        name="message"
                        placeholder="Message"
                        rows="5"
                        className="w-full p-3 border border-gray-200 rounded-md bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#FFAA01] resize-none"
                        required
                        value={formState.message}
                        onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                      />
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-6 py-3 rounded-full bg-[#FFAA01] text-white font-semibold hover:bg-yellow-600 transition disabled:opacity-60"
                        aria-busy={submitting}
                      >
                        {submitting ? "Sending..." : "Send Now"}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <ToastContainer />
    </>
  );
}

export default Homepage;
