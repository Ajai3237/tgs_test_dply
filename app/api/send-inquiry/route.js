

// // app/api/send-inquiry/route.js

// export async function POST(req) {
//   try {
//     const body = await req.json();
//     const { name, email, subject = "", message } = body || {};

//     if (!name || !email || !message) {
//       return new Response(
//         JSON.stringify({ message: "Name, email, and message are required." }),
//         { status: 400, headers: { "Content-Type": "application/json" } }
//       );
//     }

//     const STRAPI_URL = process.env.STRAPI_URL;
//     const STRAPI_TOKEN = process.env.NEXT_PUBLIC_STRAPI_API_KEY;

//     if (!STRAPI_URL || !STRAPI_TOKEN) {
//       console.error("Missing STRAPI_URL or STRAPI_API_TOKEN in .env.local");
//       return new Response(
//         JSON.stringify({ message: "Server not configured" }),
//         { status: 500, headers: { "Content-Type": "application/json" } }
//       );
//     }
//     console.log((`${STRAPI_URL.replace(/\/$/, "")}/api/inquiries`));

//     const createRes = await fetch(`${STRAPI_URL.replace(/\/$/, "")}/api/inquiries`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${STRAPI_TOKEN}`,
//       },

//       body: JSON.stringify({
//         data: {
//           name,
//           email,
//           subject,
//           message,
//         },
//       }),

//     });

//     const data = await createRes.json();

//     if (!createRes.ok) {
//       console.error("Strapi create error:", data);
//       return new Response(
//         JSON.stringify({ message: data?.error?.message || "Failed to create inquiry in Strapi" }),
//         { status: 500, headers: { "Content-Type": "application/json" } }
//       );
//     }

//     return new Response(
//       JSON.stringify({ message: "Inquiry created successfully", data }),
//       { status: 200, headers: { "Content-Type": "application/json" } }
//     );
//   } catch (error) {
//     console.error("Error in send-inquiry route:", error);
//     return new Response(
//       JSON.stringify({ message: "Internal server error" }),
//       { status: 500, headers: { "Content-Type": "application/json" } }
//     );
//   }
// }





// app/api/send-inquiry/route.js
export const runtime = 'nodejs';        // ensure Node runtime (not edge)
export const dynamic = 'force-dynamic'; // avoid any static caching

export async function POST(req) {
  try {
    const { name, email, subject = "", message } = await req.json();

    if (!name || !email || !message) {
      return Response.json(
        { message: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    const STRAPI_URL   = process.env.STRAPI_URL;        // e.g. http://31.97.226.154:1440
    const STRAPI_TOKEN = process.env.STRAPI_API_TOKEN;  // server-only token (rotate & set this)

    if (!STRAPI_URL) {
      return Response.json({ message: "STRAPI_URL missing" }, { status: 500 });
    }

    const url = `${STRAPI_URL.replace(/\/$/, "")}/api/inquiries`; // or /api/send-inquiry if that's your custom email route

    const headers = { "Content-Type": "application/json" };
    if (STRAPI_TOKEN) headers.Authorization = `Bearer ${STRAPI_TOKEN}`;

    const upstream = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({ data: { name, email, subject, message } }),
    });

    const text = await upstream.text();
    const isJson = upstream.headers.get("content-type")?.includes("application/json");
    const payload = isJson && text ? JSON.parse(text) : (text || {});

    if (!upstream.ok) {
      console.error("Strapi error:", payload);
      return Response.json(
        { message: payload?.error?.message || "Failed to create inquiry in Strapi" },
        { status: 500 }
      );
    }

    return Response.json({ message: "Inquiry created successfully", data: payload }, { status: 200 });
  } catch (error) {
    console.error("Error in send-inquiry route:", error);
    return Response.json({ message: "Internal server error" }, { status: 500 });
  }
}
