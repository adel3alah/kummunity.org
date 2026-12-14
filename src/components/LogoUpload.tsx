"use client";

import { useRef, useState } from "react";
import { setLogo } from "@/app/actions/org";
import { btnCls, btnPrimaryCls } from "@/components/ui";

const MAX = 400;

/** Reads an image, scales it down to at most 400px in the browser, and submits it as a data URL. */
export default function LogoUpload({ orgId, current, name }: { orgId: string; current: string | null; name: string }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const hidden = useRef<HTMLInputElement>(null);

  function onFile(file: File | undefined) {
    setErr("");
    if (!file) return;
    if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(file.type)) return setErr("اختر صورة PNG أو JPG أو WebP أو SVG.");
    if (file.size > 8 * 1024 * 1024) return setErr("حجم الصورة كبير جداً (الحد 8 ميجابايت).");
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, MAX / Math.max(img.width || MAX, img.height || MAX));
      const w = Math.max(1, Math.round((img.width || MAX) * k));
      const h = Math.max(1, Math.round((img.height || MAX) * k));
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      c.getContext("2d")!.drawImage(img, 0, 0, w, h);
      let data = c.toDataURL("image/png");
      if (data.length > 380_000) data = c.toDataURL("image/webp", 0.9);
      URL.revokeObjectURL(url);
      if (hidden.current) hidden.current.value = data;
      setPreview(data);
    };
    img.onerror = () => setErr("تعذرت قراءة الصورة.");
    img.src = url;
  }

  const shown = preview ?? current;
  return (
    <div className="flex flex-wrap items-center gap-5">
      <div className="flex size-28 items-center justify-center overflow-hidden rounded-2xl border border-neutral-200 bg-white p-2">
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt={`شعار ${name}`} className="max-h-full max-w-full object-contain" />
        ) : (
          <span className="text-center text-xs text-mut">لا يوجد شعار</span>
        )}
      </div>
      <div className="min-w-56 flex-1 space-y-3">
        <form action={setLogo} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="orgId" value={orgId} />
          <input ref={hidden} type="hidden" name="logo" />
          <label className={`${btnCls} cursor-pointer`}>
            اختيار صورة الشعار
            <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          {preview && <button className={btnPrimaryCls}>حفظ الشعار</button>}
        </form>
        {current && !preview && (
          <form action={setLogo}>
            <input type="hidden" name="orgId" value={orgId} />
            <input type="hidden" name="logo" value="" />
            <button className="text-sm text-red-700 hover:underline">إزالة الشعار</button>
          </form>
        )}
        {err && <p className="text-sm text-red-700">{err}</p>}
        <p className="text-xs text-mut">يظهر في المنصة وعلى غلاف تقرير PDF وPowerPoint. يُصغَّر تلقائياً.</p>
      </div>
    </div>
  );
}
