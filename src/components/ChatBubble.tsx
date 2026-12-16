"use client";

import { useEffect, useRef, useState } from "react";
import { ContactForm } from "@/components/ContactForm";

/** Round button in the bottom-right corner that opens a short message panel. */
export function ChatBubble() {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    panel.current?.querySelector<HTMLInputElement>("input")?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 print:hidden" dir="ltr">
      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-label="تواصل معنا"
          dir="rtl"
          className="w-[min(92vw,360px)] overflow-hidden rounded-2xl border border-neutral-200 bg-white text-ink shadow-[0_18px_50px_-12px_rgba(0,0,0,.35)]"
        >
          <div className="flex items-start gap-3 bg-[#0a2d28] px-4 py-3.5 text-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="" width={36} height={36} className="mt-0.5 size-9 rounded-full bg-white" />
            <div className="min-w-0 flex-1">
              <b className="block text-[15px]">تحدّث معنا</b>
              <p className="text-xs leading-relaxed text-[#a9c4bc]">مهتم بتعزيز الاستدامة المالية لمنظمتك؟ اترك رسالتك ونرد عليك بالبريد.</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="إغلاق" className="-m-1 grid size-9 place-items-center rounded-full text-xl text-white/80 hover:bg-white/10">
              ×
            </button>
          </div>
          <div className="max-h-[min(70vh,520px)] overflow-y-auto p-4">
            <ContactForm source="chat" compact />
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "إغلاق نافذة التواصل" : "تحدّث معنا"}
        className="grid size-14 place-items-center rounded-full bg-brand text-white shadow-[0_10px_30px_-8px_rgba(18,165,136,.8)] transition hover:scale-105 hover:bg-[#15b897] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
      >
        {open ? (
          <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5Z" fill="currentColor" /><circle cx="8.5" cy="9.5" r="1.2" fill="#12a588" /><circle cx="12" cy="9.5" r="1.2" fill="#12a588" /><circle cx="15.5" cy="9.5" r="1.2" fill="#12a588" /></svg>
        )}
      </button>
    </div>
  );
}
