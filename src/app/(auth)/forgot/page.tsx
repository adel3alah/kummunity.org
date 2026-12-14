import Link from "next/link";
import { forgotPassword } from "@/app/actions/auth";
import { Field, Note, SubmitButton } from "@/components/ui";

export default async function ForgotPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { sent, email, nomail } = await searchParams;
  if (sent)
    return (
      <>
        <div className="mb-5 inline-flex size-14 items-center justify-center rounded-full bg-brand-soft text-2xl text-brand-dark">✉</div>
        <h1 className="mb-2 text-3xl font-bold">تحقق من بريدك</h1>
        <p className="mb-6 leading-relaxed text-mut">
          إن كان <b dir="ltr" className="text-ink">{email}</b> مسجلاً لدينا، فستصله رسالة فيها رابط لإعادة تعيين كلمة المرور، صالح لمدة ساعة.
        </p>
        {nomail && <Note kind="info">خدمة البريد غير مفعّلة على المنصة بعد، فلم تُرسل الرسالة. تواصل مع مسؤول المنصة.</Note>}
        <Link href="/login" className="font-bold text-brand-dark hover:underline">
          العودة إلى تسجيل الدخول
        </Link>
      </>
    );
  return (
    <>
      <h1 className="mb-2 text-3xl font-bold">نسيت كلمة المرور؟</h1>
      <p className="mb-6 text-mut">اكتب بريدك وسنرسل لك رابطاً لتعيين كلمة مرور جديدة.</p>
      <form action={forgotPassword} className="space-y-4">
        <Field id="email" label="البريد الإلكتروني" type="email" required autoComplete="email" dir="ltr" />
        <SubmitButton className="w-full">أرسل الرابط</SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm">
        <Link href="/login" className="font-bold text-brand-dark hover:underline">
          العودة إلى تسجيل الدخول
        </Link>
      </p>
    </>
  );
}
