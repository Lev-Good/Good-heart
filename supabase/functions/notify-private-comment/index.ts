import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  try {
    const { postSlug, authorName, authorEmail, content } = await req.json();
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const emailTo = Deno.env.get("REPORT_EMAIL_TO") || "mytovmail@gmail.com";

    if (!resendKey) {
      return new Response(JSON.stringify({ skipped: true, reason: "RESEND_API_KEY not configured" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const html = `
      <div dir="rtl" style="font-family:Arial,sans-serif; max-width:600px; margin:0 auto; color:#0f172a;">
        <h2 style="color:#6d28d9;">הודעה פרטית חדשה מהבלוג — לב טוב דיגיטל</h2>
        <p><strong>מאת:</strong> ${authorName || "אנונימי"} ${authorEmail ? `(${authorEmail})` : ""}</p>
        <p><strong>בפוסט:</strong> <a href="https://digital.levtov.uk/post.html?slug=${encodeURIComponent(postSlug || "")}">${postSlug || ""}</a></p>
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-right:4px solid #6d28d9; padding:14px; border-radius:4px; white-space:pre-wrap; margin:16px 0;">
          ${String(content || "").replace(/</g, "&lt;")}
        </div>
        <p style="font-size:12px; color:#64748b;">ניתן לצפות ולנהל את כל ההודעות גם ב-<a href="https://digital.levtov.uk/admin.html">פאנל הניהול</a>.</p>
      </div>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Lev Tov Blog <onboarding@resend.dev>",
        to: [emailTo],
        subject: `הודעה פרטית חדשה מ-${authorName || "גולש"} בבלוג`,
        html,
      }),
    });

    if (!res.ok) throw new Error(await res.text());
    return new Response(JSON.stringify({ sent: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
