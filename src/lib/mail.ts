import "server-only";

export const appUrl = () => (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");

export const mailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);

const escHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Branded RTL email: heading, paragraphs, one action button, and a quiet note. */
export function emailHtml(o: { heading: string; paragraphs: string[]; button?: { label: string; url: string }; note?: string }) {
  const base = appUrl();
  const p = o.paragraphs.map((t) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.9;color:#121212">${escHtml(t)}</p>`).join("");
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escHtml(o.heading)}</title></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Tahoma,Arial,sans-serif" dir="rtl">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e5e5">
<tr><td style="background:#121212;padding:18px 24px" align="right"><table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding-left:12px"><img src="${base}/logo.png" width="40" height="40" alt="" style="display:block;border-radius:50%"></td>
<td style="color:#ffffff;font-size:17px;font-weight:bold">منصة تعزيز الاستدامة المالية</td></tr></table></td></tr>
<tr><td style="padding:30px 28px 8px" align="right">
<h1 style="margin:0 0 18px;font-size:22px;color:#0d7d67">${escHtml(o.heading)}</h1>${p}
${o.button ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 18px"><tr><td style="background:#12A588;border-radius:10px">
<a href="${o.button.url}" style="display:inline-block;padding:13px 28px;color:#ffffff;font-size:16px;font-weight:bold;text-decoration:none">${escHtml(o.button.label)}</a></td></tr></table>
<p style="margin:0 0 6px;font-size:13px;color:#737373">إذا لم يعمل الزر، انسخ هذا الرابط في المتصفح:</p>
<p style="margin:0 0 22px;font-size:13px;direction:ltr;text-align:left;word-break:break-all"><a href="${o.button.url}" style="color:#0d7d67">${escHtml(o.button.url)}</a></p>` : ""}
${o.note ? `<p style="margin:0 0 24px;font-size:13px;color:#737373;line-height:1.8">${escHtml(o.note)}</p>` : ""}
</td></tr>
<tr><td style="background:#fafafa;border-top:1px solid #eeeeee;padding:14px 28px;font-size:12px;color:#737373" align="right">kummunity.org · جميع الحقوق محفوظة لـ ZimamX</td></tr>
</table></td></tr></table></body></html>`;
}

/** Sends through Resend when configured. Returns false when no mail service is set up or sending fails. */
export async function sendMail(to: string, subject: string, text: string, html?: string, opts: { replyTo?: string } = {}): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!key || !from) {
    console.log(`[mail not configured] to=${to} subject=${subject}\n${text}`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, text, ...(html ? { html } : {}), ...(opts.replyTo ? { reply_to: opts.replyTo } : {}) }),
    });
    if (!res.ok) console.error("Resend error", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("Resend request failed", e);
    return false;
  }
}
