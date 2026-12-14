"use client";

import { useRef, useState } from "react";
import { setAvatar } from "@/app/actions/auth";
import { btnCls, btnPrimaryCls } from "@/components/ui";

const SIZE = 256;

/** Crops the chosen photo to a centred square, scales it to 256px and submits it as a data URL. */
export default function AvatarUpload({ current, name }: { current: string | null; name: string }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const hidden = useRef<HTMLInputElement>(null);

  function onFile(file: File | undefined) {
    setErr("");
    if (!file) return;
    if (!/^image\/(png|jpeg|webp|heic|heif)$/.test(file.type)) return setErr("اختر صورة JPG أو PNG أو WebP.");
    if (file.size > 15 * 1024 * 1024) return setErr("حجم الصورة كبير جداً (الحد 15 ميجابايت).");
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const c = document.createElement("canvas");
      c.width = SIZE;
      c.height = SIZE;
      const ctx = c.getContext("2d")!;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
      URL.revokeObjectURL(url);
      const data = c.toDataURL("image/jpeg", 0.88);
      if (hidden.current) hidden.current.value = data;
      setPreview(data);
    };
    img.onerror = () => setErr("تعذرت قراءة الصورة. جرّب صورة JPG أو PNG.");
    img.src = url;
  }

  const shown = preview ?? current;
  return (
    <div className="flex flex-wrap items-center gap-5">
      <div className="flex size-24 items-center justify-center overflow-hidden rounded-full bg-brand text-3xl font-extrabold text-ink ring-4 ring-brand-soft">
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt={`صورة ${name}`} className="size-full object-cover" />
        ) : (
          <span aria-hidden="true">{name.trim().slice(0, 1)}</span>
        )}
      </div>
      <div className="min-w-56 flex-1 space-y-3">
        <form action={setAvatar} className="flex flex-wrap items-center gap-2">
          <input ref={hidden} type="hidden" name="avatar" />
          <label className={`${btnCls} cursor-pointer`}>
            {current ? "تغيير الصورة" : "اختيار صورة"}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          {preview && <button className={btnPrimaryCls}>حفظ الصورة</button>}
        </form>
        {current && !preview && (
          <form action={setAvatar}>
            <input type="hidden" name="avatar" value="" />
            <button className="text-sm text-red-700 hover:underline">إزالة الصورة</button>
          </form>
        )}
        {err && <p className="text-sm text-red-700">{err}</p>}
        <p className="text-xs text-mut">تُقصّ الصورة مربعاً من وسطها وتُصغَّر تلقائياً. تظهر لزملائك في الفريق وسجل التغييرات.</p>
      </div>
    </div>
  );
}
