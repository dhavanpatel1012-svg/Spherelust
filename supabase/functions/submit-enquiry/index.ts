// ============================================================================
// Supabase Edge Function: submit-enquiry
// Validates enquiry payloads server-side, saves in Postgres using the server
// secret key (never exposed to the browser), generates a unique enquiry ID
// (WL-YYMMDD-XXXXX), and sends branded HTML emails via Resend:
//   1. Confirmation email to the customer (payload.email)
//   2. Notification email to the admin (ADMIN_NOTIFICATION_EMAIL)
//
// Email failures are ALWAYS caught and logged without losing the saved enquiry.
//
// Required Supabase Edge Function Secrets:
//   - RESEND_API_KEY
//   - ADMIN_NOTIFICATION_EMAIL  (email that receives new enquiry alerts)
//   - FROM_EMAIL                (e.g. "WanderLust <no-reply@yourdomain.com>")
// ============================================================================

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.47.10";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface EnquiryPayload {
  user_id?: string | null;
  enquiry_type?: "enquire_now" | "callback_request" | "plan_my_trip" | "contact";
  full_name: string;
  email: string;
  phone: string;
  country?: string;
  destination_id?: string | null;
  destination_name: string;
  tour_package_id?: string | null;
  selected_package_title?: string | null;
  departure_city: string;
  departure_date?: string | null;
  return_date?: string | null;
  adults: number;
  children: number;
  hotel_preference?: string | null;
  flight_preference?: string | null;
  travel_budget?: string | null;
  special_requests?: string | null;
  dietary_preferences?: string | null;
  other_requirements?: string | null;
  estimated_cost_inr?: number;
}

function getPrivilegedKey(): string {
  // Prefer modern Supabase secret key dict; fall back to legacy service_role key.
  const secretKeysRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (secretKeysRaw) {
    try {
      const parsed = JSON.parse(secretKeysRaw) as Record<string, string>;
      if (parsed.default) return parsed.default;
    } catch {
      // fall through
    }
  }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function sendResendEmail(params: {
  apiKey: string;
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
}): Promise<{ ok: boolean; id?: string; error?: string }> {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: params.from,
        to: [params.to],
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
        subject: params.subject,
        html: params.html,
      }),
    });

    const text = await res.text();
    if (!res.ok) {
      console.error("Resend API error:", res.status, text);
      return { ok: false, error: `HTTP ${res.status}: ${text.slice(0, 200)}` };
    }
    try {
      const parsed = JSON.parse(text) as { id?: string };
      return { ok: true, id: parsed.id };
    } catch {
      return { ok: true };
    }
  } catch (err) {
    const message = (err as Error).message || "Network error calling Resend";
    console.error("Resend fetch failed:", message);
    return { ok: false, error: message };
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const privilegedKey = getPrivilegedKey();
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const adminEmail =
      Deno.env.get("ADMIN_NOTIFICATION_EMAIL") || "concierge@spherelust.travel";
    const fromEmail =
      Deno.env.get("FROM_EMAIL") || "WanderLust <onboarding@resend.dev>";

    if (!supabaseUrl || !privilegedKey) {
      return jsonResponse(
        { error: "Server configuration missing SUPABASE_URL or secret key." },
        500
      );
    }

    const payload: EnquiryPayload = await req.json();

    // Server-side validation
    const required: Array<keyof EnquiryPayload> = [
      "full_name",
      "email",
      "phone",
      "destination_name",
      "departure_city",
    ];
    for (const field of required) {
      const val = payload[field];
      if (!val || String(val).trim().length < 2) {
        return jsonResponse({ error: `Missing or invalid field: ${field}` }, 400);
      }
    }

    const cleanEmail = payload.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return jsonResponse({ error: "Please provide a valid email address." }, 400);
    }

    const adults = Math.max(1, Math.min(30, Number(payload.adults) || 1));
    const children = Math.max(0, Math.min(20, Number(payload.children) || 0));
    const estimated = Math.max(0, Math.round(Number(payload.estimated_cost_inr) || 0));

    const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
    const randPart = crypto.randomUUID().replace(/-/g, "").slice(0, 5).toUpperCase();
    const enquiryCode = `WL-${datePart}-${randPart}`;

    // 1. Save enquiry FIRST so database persistence never depends on email delivery
    const supabaseAdmin = createClient(supabaseUrl, privilegedKey);
    const { data: savedEnquiry, error: insertError } = await supabaseAdmin
      .from("enquiries")
      .insert({
        enquiry_code: enquiryCode,
        user_id: payload.user_id || null,
        enquiry_type: payload.enquiry_type || "enquire_now",
        status: "new",
        full_name: payload.full_name.trim(),
        email: cleanEmail,
        phone: payload.phone.trim(),
        country: (payload.country || "India").trim(),
        destination_id: payload.destination_id || null,
        destination_name: payload.destination_name.trim(),
        tour_package_id: payload.tour_package_id || null,
        selected_package_title: payload.selected_package_title || null,
        departure_city: payload.departure_city.trim(),
        departure_date: payload.departure_date || null,
        return_date: payload.return_date || null,
        adults,
        children,
        hotel_preference: payload.hotel_preference || null,
        flight_preference: payload.flight_preference || null,
        travel_budget: payload.travel_budget || null,
        special_requests: payload.special_requests || null,
        dietary_preferences: payload.dietary_preferences || null,
        other_requirements: payload.other_requirements || null,
        estimated_cost_inr: estimated,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Enquiry insert failed:", insertError);
      return jsonResponse({ error: insertError.message }, 400);
    }

    // 2. Send branded emails via Resend (never fail the HTTP response if email errors)
    const emailStatus: {
      customerSent: boolean;
      adminSent: boolean;
      customerEmailId?: string;
      adminEmailId?: string;
      reason?: string;
    } = { customerSent: false, adminSent: false };

    if (!resendApiKey) {
      emailStatus.reason =
        "RESEND_API_KEY secret is not configured in Supabase Edge Function Secrets.";
    } else {
      const safeName = escapeHtml(payload.full_name.trim());
      const safeEmail = escapeHtml(cleanEmail);
      const safePhone = escapeHtml(payload.phone.trim());
      const safeCountry = escapeHtml((payload.country || "India").trim());
      const safeDest = escapeHtml(payload.destination_name.trim());
      const safePkg = escapeHtml(
        payload.selected_package_title || "Custom Bespoke Itinerary"
      );
      const safeCity = escapeHtml(payload.departure_city.trim());
      const safeDates = `${escapeHtml(payload.departure_date || "Flexible")} → ${escapeHtml(payload.return_date || "Flexible")}`;
      const safeHotel = escapeHtml(payload.hotel_preference || "Flexible");
      const safeFlight = escapeHtml(payload.flight_preference || "Flexible");
      const safeBudget = escapeHtml(payload.travel_budget || "Not specified");
      const safeDietary = escapeHtml(payload.dietary_preferences || "No preference");
      const safeOther = escapeHtml(payload.other_requirements || "None");
      const safeRequests = escapeHtml(payload.special_requests || "None");
      const safeType = escapeHtml((payload.enquiry_type || "enquire_now").replaceAll("_", " "));
      const formattedCost = estimated > 0 ? `${formatINR(estimated)}*` : "To be quoted";

      const detailRows = [
        ["Tracking Reference", `<strong>${enquiryCode}</strong>`],
        ["Destination", safeDest],
        ["Selected Package", safePkg],
        ["Departure City", safeCity],
        ["Travel Dates", safeDates],
        ["Travelers", `${adults} Adult(s), ${children} Child(ren)`],
        ["Hotel Preference", safeHotel],
        ["Flight Preference", safeFlight],
        ["Travel Budget", safeBudget],
        ["Dietary Preference", safeDietary],
        ["Special Requests", safeRequests],
        ["Other Requirements", safeOther],
        ["Indicative Estimate", `<strong>${formattedCost}</strong>`],
      ]
        .map(
          ([label, val]) => `
            <tr>
              <td style="padding: 8px 12px; font-size: 13px; color: #5A6E74; border-bottom: 1px solid #eceae2; width: 40%;">${label}</td>
              <td style="padding: 8px 12px; font-size: 13px; color: #10242A; border-bottom: 1px solid #eceae2;">${val}</td>
            </tr>`
        )
        .join("");

      const customerHtml = `
        <!doctype html>
        <html>
          <body style="margin:0; padding:24px; background:#F7F6F2; font-family:'Segoe UI', Roboto, Arial, sans-serif; color:#10242A;">
            <table width="100%" cellpadding="0" cellspacing="0" style="max-width:620px; margin:0 auto; background:#ffffff; border-radius:20px; overflow:hidden; border:1px solid #e2e8f0;">
              <tr>
                <td style="background:#073542; padding:28px 32px; color:#ffffff;">
                  <p style="margin:0; font-size:11px; font-weight:700; letter-spacing:0.24em; text-transform:uppercase; color:#C9A452;">WanderLust · Global Journeys</p>
                  <h1 style="margin:8px 0 0; font-size:26px; font-weight:700; line-height:1.2;">Your Travel Enquiry Is Confirmed</h1>
                  <p style="margin:8px 0 0; font-size:13px; color:rgba(255,255,255,0.8);">Tracking Reference: <strong style="color:#DFC27C;">${enquiryCode}</strong></p>
                </td>
              </tr>
              <tr>
                <td style="padding:28px 32px;">
                  <p style="margin:0 0 12px; font-size:15px;">Dear <strong>${safeName}</strong>,</p>
                  <p style="margin:0 0 20px; font-size:14px; line-height:1.6; color:#334155;">
                    Thank you for choosing WanderLust! Your travel enquiry has been received successfully. Our dedicated travel consultant will contact you shortly with a personalized travel proposal.
                  </p>
                  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F7F6F2; border-radius:14px; overflow:hidden; border:1px solid #eceae2;">
                    ${detailRows}
                  </table>
                  <p style="margin:20px 0 0; font-size:12px; line-height:1.5; color:#5A6E74;">
                    *No online payment has been collected. All prices shown are indicative sample estimates until confirmed in your personalized itinerary proposal.
                  </p>
                  <p style="margin:16px 0 0; font-size:13px; color:#10242A;">
                    Have questions? Simply reply to this email and quote <strong>${enquiryCode}</strong>.
                  </p>
                </td>
              </tr>
              <tr>
                <td style="background:#0B4B5C; padding:16px 32px; color:rgba(255,255,255,0.75); font-size:11px; text-align:center;">
                  © ${new Date().getFullYear()} WanderLust Global Travel · Enquiry-Based Bespoke Journeys
                </td>
              </tr>
            </table>
          </body>
        </html>
      `;

      const adminHtml = `
        <!doctype html>
        <html>
          <body style="margin:0; padding:24px; background:#F7F6F2; font-family:'Segoe UI', Roboto, Arial, sans-serif; color:#10242A;">
            <table width="100%" cellpadding="0" cellspacing="0" style="max-width:620px; margin:0 auto; background:#ffffff; border-radius:16px; overflow:hidden; border:1px solid #e2e8f0;">
              <tr>
                <td style="background:#0B4B5C; padding:20px 28px; color:#ffffff;">
                  <p style="margin:0; font-size:11px; letter-spacing:0.2em; text-transform:uppercase; color:#DFC27C; font-weight:700;">Admin Notification · ${safeType}</p>
                  <h2 style="margin:6px 0 0; font-size:20px;">New Enquiry: ${safeDest} (${enquiryCode})</h2>
                </td>
              </tr>
              <tr>
                <td style="padding:24px 28px;">
                  <p style="margin:0 0 12px; font-size:14px;"><strong>Customer:</strong> ${safeName}</p>
                  <p style="margin:0 0 6px; font-size:13px;"><strong>Email:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
                  <p style="margin:0 0 6px; font-size:13px;"><strong>Phone / WhatsApp:</strong> ${safePhone}</p>
                  <p style="margin:0 0 16px; font-size:13px;"><strong>Country:</strong> ${safeCountry}</p>
                  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F7F6F2; border-radius:12px; overflow:hidden; border:1px solid #eceae2;">
                    ${detailRows}
                  </table>
                </td>
              </tr>
            </table>
          </body>
        </html>
      `;

      const [custResult, adminResult] = await Promise.all([
        sendResendEmail({
          apiKey: resendApiKey,
          from: fromEmail,
          to: cleanEmail,
          replyTo: adminEmail,
          subject: `WanderLust Enquiry Confirmed — ${enquiryCode} (${safeDest})`,
          html: customerHtml,
        }),
        sendResendEmail({
          apiKey: resendApiKey,
          from: fromEmail,
          to: adminEmail,
          replyTo: cleanEmail,
          subject: `New Enquiry [${enquiryCode}] — ${safeDest} · ${safeName}`,
          html: adminHtml,
        }),
      ]);

      emailStatus.customerSent = custResult.ok;
      emailStatus.customerEmailId = custResult.id;
      emailStatus.adminSent = adminResult.ok;
      emailStatus.adminEmailId = adminResult.id;

      const errs: string[] = [];
      if (!custResult.ok && custResult.error) errs.push(`Customer email: ${custResult.error}`);
      if (!adminResult.ok && adminResult.error) errs.push(`Admin email: ${adminResult.error}`);
      if (errs.length > 0) emailStatus.reason = errs.join(" | ");
    }

    return jsonResponse({ enquiry: savedEnquiry, emailStatus }, 200);
  } catch (err) {
    console.error("submit-enquiry unhandled error:", err);
    return jsonResponse(
      { error: (err as Error).message || "Failed to process enquiry." },
      500
    );
  }
});
