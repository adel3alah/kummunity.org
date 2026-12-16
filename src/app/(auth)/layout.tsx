import { Brand, Rights } from "@/components/ui";
import { LegalLinks } from "@/components/LegalLinks";
import { ChatBubble } from "@/components/ChatBubble";

const POINTS = [
  ["كل رقم بمصدره", "الوثيقة والصفحة والسطر الذي يثبته، أو المعادلة التي حسبته."],
  ["نماذج OSI كاملة", "من بطاقة المنظمة إلى توزيع الاستثمارات على مراحل التشغيل والخدمات والأثر."],
  ["فريق وصلاحيات", "مالك ومحرر ومطّلع، وسجل لكل تعديل على القيم والمصادر."],
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-6 pt-6 pb-24 sm:px-10 lg:pb-6">
        <Brand />
        <div className="flex flex-1 items-center justify-center py-10">
          <main className="w-full max-w-sm">{children}</main>
        </div>
        <div className="flex flex-col items-center gap-2 text-center text-xs text-mut">
          <LegalLinks className="justify-center" />
          <Rights dark={false} />
        </div>
      </div>
      <div className="bg-dots relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-center">
        <div className="absolute -top-24 -end-24 size-[28rem] rounded-full bg-brand/25 blur-[110px]" />
        <div className="relative mx-auto w-full max-w-lg">
          <p className="text-sm font-medium text-brand">للمنظمات غير الربحية وأخصائيي الاستدامة والاستثمار</p>
          <h2 className="mt-4 text-4xl font-bold leading-tight">كل رقم في تحليل الاستدامة يعرف من أين جاء</h2>
          <div className="mt-10 space-y-3">
            {POINTS.map(([t, d]) => (
              <div key={t} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <b className="text-brand">{t}</b>
                <p className="mt-1 text-sm leading-relaxed text-neutral-300">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <ChatBubble />
    </div>
  );
}
