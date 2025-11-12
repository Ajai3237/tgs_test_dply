// import axios from "axios";

// const API_KEY = process.env.NEXT_PUBLIC_STRAPI_API_KEY;
// const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;


// const api = axios.create({
//   baseURL: BASE_URL,
//   headers: {
//     Authorization: `Bearer ${API_KEY}`,
//   },
// });

// const getCategory = () => api.get("/about-uses?populate=*");
// const getServiceData = () => api.get("/services?populate=*");
// const getContactData = () => api.get("/contact-uses?populate=*");
// const getCareerData = () => api.get("/careers?populate=*");
// const getHomeData = () => api.get("/homes?populate=*");
// const getHeaderData = () => api.get("/headers?populate=*");
// const getFooterData = () => api.get("/footers?populate=*");

// export default {
//   getCategory,
//   getServiceData,
//   getContactData,
//   getCareerData,
//   getHomeData,
//   getHeaderData,
//   getFooterData
// };




// app/_uitils/glopalApi.jsx
import axios from "axios";

const API_KEY  = process.env.NEXT_PUBLIC_STRAPI_API_KEY;
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    Authorization: `Bearer ${API_KEY}`,
  },
});

const getCategory    = () => api.get("/about-uses?populate=*");
const getServiceData = () => api.get("/services?populate=*");
const getContactData = () => api.get("/contact-uses?populate=*");
const getCareerData  = () => api.get("/careers?populate=*");
const getHomeData    = () => api.get("/homes?populate=*");
const getHeaderData  = () => api.get("/headers?populate=*");
const getFooterData  = () => api.get("/footers?populate=*");

/**
 * NEW: send inquiry through your Next.js API route
 * This hits /api/send-inquiry on your deployed site (same origin),
 * which then forwards to Strapi on the server side — no 405s, no mixed content.
 */
const sendInquiry = (payload) =>
  fetch("/api/send-inquiry", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).then(async (r) => {
    if (!r.ok) throw new Error(await r.text());
    return r.json();
  });

export default {
  getCategory,
  getServiceData,
  getContactData,
  getCareerData,
  getHomeData,
  getHeaderData,
  getFooterData,
  sendInquiry, // ← export it
};
