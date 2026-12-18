"use client";

import { useEffect, useRef, useState } from "react";
import { uploadPresigned } from "@vercel/blob/client";

const ERR: Record<string, string> = {
  storage_off: "التخزين غير مفعّل بعد في المنصة.",
  forbidden: "لا تملك صلاحية رفع الملفات في هذه المنظمة.",
  unauthorized: "انتهت الجلسة. سجّل الدخول من جديد.",
  no_doc: "احفظ بيانات المستند أولاً ثم ارفع ملفه.",
};

function sizeTxt(n: number) {
  return n > 1048576 ? (n / 1048576).toFixed(1) + " م.ب" : Math.max(1, Math.round(n / 1024)) + " ك.ب";
}

export default function UploadClient() {
  const [state, setState] = useState<"idle" | "up" | "done" | "err">("idle");
  const [pct, setPct] = useState(0);
  const [msg, setMsg] = useState("");
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function send(f: File, orgArg?: string, keyArg?: string): Promise<boolean> {
    const q = new URLSearchParams(window.location.search);
    const org = orgArg || q.get("org") || "";
    const key = keyArg || q.get("key") || "";
    const tell = (m: Record<string, unknown>) => window.parent?.postMessage({ ...m, key }, window.location.origin);
    if (!org || !key) return false;
    setState("up");
    setPct(0);
    setMsg(`${f.name} · ${sizeTxt(f.size)}`);
    try {
      const ext = (f.name.match(/\.[a-z0-9]{2,5}$/i) || [".pdf"])[0].toLowerCase();
      const b = await uploadPresigned(`orgs/${org}/${key}/${Date.now().toString(36)}${ext}`, f, {
        access: "private",
        handleUploadUrl: "/api/blob-upload",
        clientPayload: JSON.stringify({ org, key }),
        multipart: f.size > 8 * 1024 * 1024,
        onUploadProgress: (e) => {
          setPct(Math.round(e.percentage));
          tell({ type: "kmm-progress", pct: Math.round(e.percentage) });
        },
      });
      const r = await fetch(`/api/orgs/${encodeURIComponent(org)}/docs/${encodeURIComponent(key)}/file`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ pathname: b.pathname, name: f.name }),
      });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "failed");
      setState("done");
      setMsg(`رُفع «${f.name}». يفتحه أعضاء فريق المنظمة من المنصة على الصفحة المشار إليها.`);
      tell({ type: "kmm-upload" });
      return true;
    } catch (e) {
      const code = String((e as Error).message || "");
      const k = Object.keys(ERR).find((x) => code.includes(x));
      setState("err");
      const m = k ? ERR[k] : "تعذر رفع الملف. جرّب مرة أخرى، أو تأكد أن الملف PDF أو صورة أو ملف Office وحجمه أقل من 200 م.ب.";
      setMsg(m);
      tell({ type: "kmm-upload-err", msg: m });
      return false;
    }
  }

  // Lets the workspace page upload a file chosen in its own form, through this same-origin frame.
  useEffect(() => {
    (window as unknown as { kmmSend?: typeof send }).kmmSend = send;
  });

  return (
    <main dir="rtl" className="min-h-[100dvh] bg-white p-5 text-[15px] text-neutral-900">
      <div
        onClick={() => state !== "up" && input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f && state !== "up") send(f);
        }}
        role="presentation"
        className={`flex min-h-44 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center ${over ? "border-[#12a588] bg-[#e3f5f1]" : "border-neutral-300 bg-neutral-50"}`}
      >
        <input
          ref={input}
          type="file"
          className="sr-only"
          accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx,.pptx,.doc,.xls"
          disabled={state === "up"}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) send(f);
          }}
        />
        <b className="text-base">{state === "up" ? "جارٍ الرفع…" : "اسحب الملف إلى هنا"}</b>
        {state !== "up" && (
          <>
            <span className="text-sm text-neutral-500">أو</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                input.current?.click();
              }}
              className="rounded-xl bg-[#12a588] px-5 py-2.5 text-[15px] font-bold text-white hover:bg-[#0d7d67] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d7d67]"
            >
              {state === "done" ? "استبدال بملف آخر" : "استعراض الملفات"}
            </button>
          </>
        )}
        <span className="text-sm text-neutral-500">PDF أو صورة أو ملف Office، حتى 200 م.ب. يحفظ في مخزن خاص لا يفتحه إلا أعضاء المنظمة.</span>
      </div>
      {state === "up" && (
        <div className="mt-4" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <div className="h-2 overflow-hidden rounded-full bg-neutral-200">
            <div className="h-full bg-[#12a588] transition-[width]" style={{ width: pct + "%" }} />
          </div>
          <p className="mt-2 text-sm text-neutral-600">
            {msg} · {pct}%
          </p>
        </div>
      )}
      {state !== "up" && msg && (
        <p role="status" className={`mt-4 rounded-xl p-3 text-sm ${state === "err" ? "bg-red-50 text-red-700" : "bg-[#e3f5f1] text-[#0d7d67]"}`}>
          {msg}
        </p>
      )}
    </main>
  );
}
