const LINKS = [
  ["/privacy", "سياسة الخصوصية"],
  ["/terms", "شروط الاستخدام"],
  ["/contact", "تواصل معنا"],
] as const;

export function LegalLinks({ className = "" }: { className?: string }) {
  return (
    <nav aria-label="روابط قانونية" className={`flex flex-wrap items-center gap-x-5 gap-y-1 ${className}`}>
      {LINKS.map(([href, label]) => (
        <a key={href} href={href} className="hover:underline">
          {label}
        </a>
      ))}
    </nav>
  );
}
