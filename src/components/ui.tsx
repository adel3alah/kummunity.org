
export const inputCls =
  "block w-full min-h-11 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/25";
export const btnPrimaryCls =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-5 font-bold text-ink transition hover:bg-[#15b897] disabled:opacity-50";
export const btnCls =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 font-medium text-ink transition hover:border-brand";

export function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-neutral-700">
      {children}
    </label>
  );
}

export function Field({ id, label, ...rest }: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <input id={id} name={id} className={inputCls} {...rest} />
    </div>
  );
}

export function Note({ kind = "err", children }: { kind?: "err" | "ok" | "info"; children: React.ReactNode }) {
  const c =
    kind === "err"
      ? "border-red-200 bg-red-50 text-red-800"
      : kind === "ok"
        ? "border-brand/30 bg-brand-soft text-brand-dark"
        : "border-neutral-200 bg-paper text-neutral-700";
  return <div className={`mb-4 rounded-lg border px-4 py-3 text-sm leading-relaxed ${c}`}>{children}</div>;
}

export function Mark({ size = 40 }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo.png" alt="Kummunity" width={size} height={size} className="shrink-0" style={{ width: size, height: size }} />;
}

export function Brand({ dark = false, href = "/" }: { dark?: boolean; href?: string }) {
  return (
    <a href={href} className="flex items-center gap-2.5" title={href === "/" ? undefined : "اللوحة الرئيسية"}>
      <Mark />
      <span className={`leading-tight ${dark ? "text-white" : "text-ink"}`}>
        <b className="block text-[15px]">منصة تعزيز الاستدامة المالية</b>
        <span className={`text-xs ${dark ? "text-neutral-400" : "text-mut"}`}>kummunity.org</span>
      </span>
    </a>
  );
}

export function Rights({ dark = true }: { dark?: boolean }) {
  return (
    <span className={dark ? "text-neutral-400" : "text-mut"}>
      جميع الحقوق محفوظة لـ{" "}
      <a href="https://www.zimamx.sa/" target="_blank" rel="noopener" className="font-bold text-brand hover:underline">
        ZimamX
      </a>{" "}
      <span dir="ltr">© {new Date().getFullYear()}</span>
    </span>
  );
}

export function SubmitButton({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <button type="submit" className={`${btnPrimaryCls} ${className}`}>
      {children}
    </button>
  );
}
