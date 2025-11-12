"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin } from "lucide-react";
import GlobalApi from "../_uitils/GlobalApi";
import { toast, ToastContainer } from "react-toastify";

const emailjs = dynamic(() => import("emailjs-com"), { ssr: false });

/* tiny shimmer block */
const Skeleton = ({ className = "" }) => <div className={`shimmer ${className}`} />;

function Contactpage() {
  const [ContactData, setContactData] = useState([]);
  const [activeLocation, setActiveLocation] = useState(0);
  const [showMap, setShowMap] = useState(false);
  const [mountedIframes, setMountedIframes] = useState(new Set());
  const form = useRef();

  const isLoading = ContactData.length === 0;

  // Fetch contact data
  const getContactDataList = () => {
    GlobalApi.getContactData()
      .then((res) => setContactData(res.data.data ?? []))
      .catch((err) => console.error("Error fetching contact data:", err));
  };
  useEffect(() => { getContactDataList(); }, []);

  // --- Helper: parse maps from Strapi response ---
  function parseMapsFromStrapi(raw) {
    if (!raw) return [];
    const item = Array.isArray(raw) ? raw[0] || {} : raw || {};

    if (Array.isArray(item.contact_json) && item.contact_json.length > 0) {
      return item.contact_json
        .map((loc) => loc && ({
          name: loc.name || loc.mapName || "",
          mapUrl: loc.mapUrl || loc.map_url || loc.url || "",
          link: loc.link || loc.mapLink || loc.map_link || "",
        }))
        .filter(Boolean)
        .filter((loc) => loc.name && loc.mapUrl);
    }

    const keys = Object.keys(item);
    const indexSet = new Set();
    keys.forEach((k) => { const m = k.match(/^map_(?:name|url|link)(\d+)$/i); if (m?.[1]) indexSet.add(+m[1]); });
    if (indexSet.size === 0) {
      keys.forEach((k) => { const m = k.match(/map(?:_?name|Name|_?url|Url|_?link|Link)(\d+)/); if (m?.[1]) indexSet.add(+m[1]); });
    }

    const indices = Array.from(indexSet).sort((a, b) => a - b);
    return indices.map((i) => {
      const name = item[`map_name${i}`] ?? item[`mapName${i}`] ?? item[`map_name_${i}`] ?? "";
      const mapUrl = item[`map_url${i}`] ?? item[`mapUrl${i}`] ?? item[`map_url_${i}`] ?? "";
      const link = item[`map_link${i}`] ?? item[`mapLink${i}`] ?? item[`map_link_${i}`] ?? "";
      if (!name || !mapUrl) return null;
      return { name, mapUrl, link };
    }).filter(Boolean);
  }

  const locations = React.useMemo(() => parseMapsFromStrapi(ContactData), [ContactData]);

  // Reset active/mounted if locations change — ensure first map is mounted and shown
  useEffect(() => {
    if (!locations || locations.length === 0) {
      setActiveLocation(0);
      setMountedIframes(new Set());
      setShowMap(false);
      return;
    }
    setActiveLocation(0);
    setMountedIframes(new Set([0]));
    setShowMap(true);
  }, [locations]);

  function handleSelectLocation(idx) {
    setActiveLocation(idx);
    setShowMap(true);
    setMountedIframes((prev) => new Set(prev).add(idx));
  }

  // --------------------------
  const [formState, setFormState] = useState({ name: "", subject: "", email: "", message: "" });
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
    //     body: JSON.stringify(formState),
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

  const heroImg = ContactData[0]?.contact_us_banner_img?.[0]?.url;

  return (
    <>
      {/* Hero Section */}
      <div className="relative w-full h-[550px] sm:h-[500px] md:h-[640px] overflow-hidden">
        {isLoading ? (
          <>
            <Skeleton className="w-full h-full rounded-none" />
            <div className="absolute inset-0 bg-black/30" />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-4">
              <Skeleton className="h-10 w-64 rounded-lg" />
              <Skeleton className="h-4 w-[60%] rounded-md" />
            </div>
          </>
        ) : (
          <>
            <Image
              src={heroImg}
              alt="Contact Banner"
              fill
              priority
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 100vw, 1200px"
            />
            <div className="absolute inset-0 bg-black/40"></div>
            <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4">
              <motion.h1
                initial={{ y: -100, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 120, damping: 12 }}
                className="text-white font-bold text-3xl sm:text-4xl md:text-5xl lg:text-[55px] leading-snug"
              >
                Contact <span className="text-[#FFAA01]">Us</span>
              </motion.h1>
              <motion.p
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3, duration: 0.8 }}
                className="mt-4 text-sm sm:text-base md:text-lg lg:text-lg text-gray-200 max-w-xl sm:max-w-2xl md:max-w-3xl leading-relaxed"
              >
                {ContactData[0]?.contact_us_banner_description}
              </motion.p>
            </div>
          </>
        )}
      </div>

      {/* Contact Form + Newsletter */}
      <section className="w-full bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12">
          <div className="text-center mb-12">

            <h2 id="contact" className="text-[25px] font-bold text-[#333]">
              {ContactData[0]?.contact_us_enquiries_title?.split(" ")[0]}{" "}
              <span className="text-[#FFAA01]">
                {ContactData[0]?.contact_us_enquiries_title?.split(" ")[1]}
              </span>{" "}
              {ContactData[0]?.contact_us_enquiries_title?.split(" ").slice(2).join(" ")}
            </h2>

            <div className="mt-2 w-20 h-[2px] bg-gray-300 mx-auto"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            {/* Left newsletter card */}
            {isLoading ? (
              <div className="rounded-3xl p-8 shadow-2xl relative">
                <Skeleton className="absolute inset-0 rounded-3xl" />
                <div className="relative z-10 space-y-4">
                  <Skeleton className="h-6 w-56 rounded-md" />
                  <Skeleton className="h-4 w-[85%] rounded-md" />
                  <Skeleton className="h-12 w-full rounded-full" />
                  <Skeleton className="h-10 w-40 rounded-full" />
                </div>
              </div>
            ) : (
              <div
                className="bg-cover bg-center rounded-3xl p-8 shadow-2xl relative text-white"
                style={{ backgroundImage: `url(${ContactData[0]?.contact_us_enquiries1_image?.[0]?.url})` }}
              >
                <div className="absolute inset-0 bg-black/50 rounded-3xl"></div>
                <div className="relative z-10">
                  <h3 className="text-xl font-bold mb-4">{ContactData[0].contact_us_enquiries1_title}</h3>
                  <p className="mb-6 text-sm leading-6">{ContactData[0].contact_us_enquiries1_description}</p>
                  <div className="flex flex-col space-y-4">
                    <input
                      type="email"
                      placeholder="EMAIL"
                      className="px-4 py-3 rounded-full bg-white/20 text-white placeholder-white/70 border border-white/30 focus:outline-none"
                    />
                    <button className="px-6 py-3 rounded-full bg-black text-white font-semibold tracking-[3px] hover:bg-gray-900 transition">
                      SUBMIT
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Right form */}
            {isLoading ? (
              <div className="bg-white/20 rounded-xl p-6">
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Skeleton className="h-10 w-full rounded-md" />
                    <Skeleton className="h-10 w-full rounded-md" />
                  </div>
                  <Skeleton className="h-10 w-full rounded-md" />
                  <Skeleton className="h-28 w-full rounded-md" />
                  <Skeleton className="h-10 w-40 rounded-full" />
                </div>
              </div>
            ) : (
              <div className="flex-1 p-5 rounded-lg">
                <div className="bg-white/20 rounded-xl p-6 flex flex-col space-y-4">
                  <form onSubmit={handleSubmit} className="space-y-5" aria-label="Contact form">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text" name="name" placeholder="Name"
                        className="w-full p-3 border border-gray-200 rounded-md bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#FFAA01]"
                        required value={formState.name}
                        onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      />
                      <input
                        type="text" name="subject" placeholder="Subject"
                        className="w-full p-3 border border-gray-200 rounded-md bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#FFAA01]"
                        value={formState.subject}
                        onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                      />
                    </div>
                    <input
                      type="email" name="email" placeholder="Email"
                      className="w-full p-3 border border-gray-200 rounded-md bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#FFAA01]"
                      required value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    />
                    <textarea
                      name="message" placeholder="Message" rows="5"
                      className="w-full p-3 border border-gray-200 rounded-md bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#FFAA01] resize-none"
                      required value={formState.message}
                      onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    />
                    <button
                      type="submit" disabled={submitting}
                      className="px-6 py-3 rounded-full bg-[#FFAA01] text-white font-semibold hover:bg-yellow-600 transition disabled:opacity-60"
                      aria-busy={submitting}
                    >
                      {submitting ? "Sending..." : "Send Now"}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Contact Cards */}
      <section
        className="relative bg-fixed bg-center bg-cover py-16"
        style={{ backgroundImage: !isLoading ? `url(${ContactData[0]?.contact_us_enqpalx_img?.[0]?.url})` : undefined }}
      >
        <div className="absolute inset-0 bg-black/50"></div>
        <div className="relative z-10 max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-10">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="rounded-4xl p-8">
                <Skeleton className="h-10 w-10 rounded-full mx-auto mb-4" />
                <Skeleton className="h-4 w-48 mx-auto rounded-md" />
              </div>
            ))
            : [
              { icon: Mail, text: ContactData[0].contact_us_enqMail },
              { icon: Phone, text: `+91 ${ContactData[0].contact_us_enqnumber}` },
              { icon: MapPin, text: ContactData[0].contact_us_enqlocation },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 + idx * 0.1 }}
                className="bg-white/10 backdrop-blur-sm border border-[#FFAA01] rounded-4xl p-8 text-center shadow-2xl hover:scale-105 transition"
              >
                <item.icon className="mx-auto text-white w-10 h-10 mb-4" />
                <p className="text-white font-semibold tracking-[2px]">{item.text}</p>
              </motion.div>
            ))}
        </div>
      </section>

      {/* Map Section */}
      <section className="w-full bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Locations list */}
          <div className="space-y-6 mt-[-11px]">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 uppercase">
              Where <span className="text-[#FFAA01]">We</span> Are
            </h2>

            {isLoading
              ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-5 rounded-xl shadow-md">
                  <Skeleton className="h-6 w-52 rounded-md" />
                </div>
              ))
              : locations.map((loc, idx) => (
                <motion.div
                  key={idx}
                  onClick={() => handleSelectLocation(idx)}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  whileHover={{ scale: 1.05 }}
                  className={`cursor-pointer flex items-start gap-4 p-5 rounded-xl transition shadow-md ${activeLocation === idx
                      ? "bg-[#FFAA01] text-white shadow-[0_0_25px_rgba(255,170,1,0.6)]"
                      : "bg-white hover:bg-gray-100 text-gray-800"
                    }`}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && handleSelectLocation(idx)}
                  aria-pressed={activeLocation === idx}
                  aria-label={`Show map for ${loc.name}`}
                >
                  <MapPin className={`mt-1 ${activeLocation === idx ? "text-white" : "text-[#FFAA01]"}`} />
                  <div><h3 className="text-lg font-semibold">{loc.name}</h3></div>
                </motion.div>
              ))}
          </div>

          {/* Map */}
          <div className="md:col-span-2 relative">
            {isLoading ? (
              <div className="overflow-hidden rounded-2xl shadow-xl border border-gray-200">
                <Skeleton className="h-[500px] w-full rounded-none" />
              </div>
            ) : showMap ? (
              <motion.div
                key={activeLocation}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6 }}
                className="overflow-hidden rounded-2xl shadow-xl border border-gray-200"
              >
                {mountedIframes.has(activeLocation) ? (
                  <iframe
                    src={locations[activeLocation].mapUrl}
                    width="100%"
                    height="500"
                    style={{ border: 0 }}
                    loading="eager"
                    referrerPolicy="no-referrer-when-downgrade"
                    title={`Google Map - ${locations[activeLocation].name}`}
                  />
                ) : (
                  <div className="flex items-center justify-center h-[500px]">
                    <p className="text-gray-500">Click a location to load the map.</p>
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="overflow-hidden rounded-2xl shadow-xl border border-gray-200 min-h-[260px] flex items-center justify-center">
                <p className="text-gray-500">Select a location to view the map.</p>
              </div>
            )}

            {!isLoading && showMap && (
              <motion.a
                href={locations[activeLocation].link || locations[activeLocation].mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-4 right-4 bg-[#FFAA01] text-white px-4 py-2 rounded-full shadow-lg hover:bg-yellow-600 transition"
                initial={{ scale: 0.8, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5 }}
                aria-label={`Open ${locations[activeLocation].name} in Google Maps`}
              >
                Open in Google Maps
              </motion.a>
            )}
          </div>
        </div>
      </section>

      <ToastContainer />
    </>
  );
}

export default Contactpage;
