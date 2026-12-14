import Link from "next/link";
import { resetPassword } from "@/app/actions/auth";
import { Field, Note, SubmitButton } from "@/components/ui";

const ERR: Record<string, string> = {
  short: "كلمة المرور يجب أن تكون 8 أحرف على الأقل.",
  mismatch: "كلمتا المرور غير متطابقتين.",
};

export default async function ResetPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { token, error } = await searchParams;
  if (!token || error === "expired")
    return (
      <>
        <h1 className="mb-4 text-3xl font-bold">الرابط غير صالح</h1>
        <Note>انتهت صلاحية رابط إعادة التعيين أو استُخدم من قبل.</Note>
        <Link href="/forgot" className="font-bold text-brand-dark hover:underline">
          اطلب رابطاً جديداً
        </Link>
      </>
    );
  return (
    <>
      <h1 className="mb-2 text-3xl font-bold">كلمة مرور جديدة</h1>
      <p className="mb-6 text-mut">اختر كلمة مرور من 8 أحرف على الأقل.</p>
      {error && ERR[error] && <Note>{ERR[error]}</Note>}
      <form action={resetPassword} className="space-y-4">
        <input type="hidden" name="token" value={token} />
        <Field id="password" label="كلمة المرور الجديدة" type="password" required minLength={8} autoComplete="new-password" dir="ltr" />
        <Field id="confirm" label="تأكيد كلمة المرور" type="password" required minLength={8} autoComplete="new-password" dir="ltr" />
        <SubmitButton className="w-full">حفظ والدخول</SubmitButton>
      </form>
    </>
  );
}
