"use client";

import { useState } from "react";
import { btnPrimaryCls, inputCls } from "@/components/ui";

type State = { kind: "idle" | "sending" | "ok" | "err"; msg?: string };

/** Shared by the contact page and the chat bubble; posts to /api/contact. */
export function ContactForm({ source, compact = false }: { source: "page" | "chat"; compact?: boolean }) {
  const [st, setSt] = useState<State>({ kind: "idle" });
  const id = (k: string) => `${source}-${k}`;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setSt({ kind: "sending" });
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(f.entries()), source }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return setSt({ kind: "err", msg: j.error || "تعذر الإرسال، حاول مرة أخرى." });
      setSt({ kind: "ok" });
    } catch {
      setSt({ kind: "err", msg: "تعذر الاتصال. تحقق من الإنترنت وحاول مرة أخرى." });
    }
  }

  if (st.kind === "ok")
    return (
      <div className="rounded-xl border border-brand/30 bg-brand-soft p-4 text-sm leading-relaxed text-brand-dark" role="status">
        <b className="mb-1 block text-base">وصلتنا رسالتك</b>
        أرسلنا تأكيداً إلى بريدك، وسنرد عليك عليه في أقرب وقت.
      </div>
    );

  const lab = "mb-1 block text-sm font-medium text-neutral-700";
  const inp = `${inputCls} ${compact ? "min-h-10 py-1.5 text-[15px]" : ""}`;
  return (
    <form onSubmit={onSubmit} className={compact ? "space-y-2.5" : "space-y-4"} noValidate={false}>
      <div className={compact ? "space-y-2.5" : "grid gap-4 sm:grid-cols-2"}>
        <div>
          <label htmlFor={id("name")} className={lab}>الاسم</label>
          <input id={id("name")} name="name" required minLength={2} maxLength={120} autoComplete="name" className={inp} />
        </div>
        <div>
          <label htmlFor={id("email")} className={lab}>البريد الإلكتروني</label>
          <input id={id("email")} name="email" type="email" required maxLength={200} autoComplete="email" dir="ltr" className={inp} />
        </div>
        <div>
          <label htmlFor={id("org")} className={lab}>المنظمة <span className="font-normal text-mut">(اختياري)</span></label>
          <input id={id("org")} name="org" maxLength={200} autoComplete="organization" className={inp} />
        </div>
        {!compact && (
          <div>
            <label htmlFor={id("phone")} className={lab}>الجوال <span className="font-normal text-mut">(اختياري)</span></label>
            <input id={id("phone")} name="phone" type="tel" maxLength={40} autoComplete="tel" dir="ltr" className={inp} />
          </div>
        )}
      </div>
      <div>
        <label htmlFor={id("message")} className={lab}>رسالتك</label>
        <textarea id={id("message")} name="message" required minLength={5} maxLength={4000} rows={compact ? 3 : 6} className={`${inp} resize-y`} placeholder={compact ? "كيف نساعد منظمتك؟" : "أخبرنا عن منظمتك وما تحتاجه من التحليل"} />
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor={id("website")}>اترك هذا الحقل فارغاً</label>
        <input id={id("website")} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {st.kind === "err" && <p className="text-sm text-red-700" role="alert">{st.msg}</p>}
      <button type="submit" disabled={st.kind === "sending"} className={`${btnPrimaryCls} w-full`}>
        {st.kind === "sending" ? "جارٍ الإرسال…" : "إرسال الرسالة"}
      </button>
      <p className="text-xs leading-relaxed text-mut">
        نستخدم بياناتك للرد عليك فقط، كما في <a href="/privacy" className="text-brand-dark underline">سياسة الخصوصية</a>.
      </p>
    </form>
  );
}
