import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = { title: "تواصل معنا · منصة تحليل الاستدامة المالية" };

export default function ContactPage() {
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <div>
        <h1 className="text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold leading-tight">تواصل معنا</h1>
        <p className="mt-4 leading-loose text-neutral-700">
          تريد تحليل الاستدامة المالية لمنظمتك، أو لديك سؤال عن المنصة أو عن نموذج OSI؟ اكتب لنا وسنرد عليك بالبريد في أقرب وقت.
        </p>
        <dl className="mt-8 space-y-5 text-[15px]">
          <div>
            <dt className="font-bold text-brand-dark">البريد الإلكتروني</dt>
            <dd className="mt-1"><a href="mailto:hello@kummunity.org" dir="ltr" className="hover:underline">hello@kummunity.org</a></dd>
          </div>
          <div>
            <dt className="font-bold text-brand-dark">الجهة المالكة</dt>
            <dd className="mt-1"><a href="https://www.zimamx.sa/" target="_blank" rel="noopener" className="hover:underline">ZimamX</a></dd>
          </div>
        </dl>
      </div>
      <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-7">
        <ContactForm source="page" />
      </div>
    </div>
  );
}
