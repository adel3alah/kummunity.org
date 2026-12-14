import Link from "next/link";
import { login } from "@/app/actions/auth";
import { Field, Note, SubmitButton } from "@/components/ui";

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { error, next, invite } = await searchParams;
  const reg = invite ? `/register?invite=${encodeURIComponent(invite)}` : "/register";
  return (
    <>
      <h1 className="mb-2 text-3xl font-bold">تسجيل الدخول</h1>
      <p className="mb-6 text-mut">{invite ? "سجّل الدخول لقبول الدعوة والانضمام إلى المنظمة." : "أهلاً بعودتك."}</p>
      {error && <Note>البريد الإلكتروني أو كلمة المرور غير صحيحة.</Note>}
      <form action={login} className="space-y-4">
        <input type="hidden" name="next" value={next ?? "/app"} />
        {invite && <input type="hidden" name="invite" value={invite} />}
        <Field id="email" label="البريد الإلكتروني" type="email" required autoComplete="email" dir="ltr" />
        <Field id="password" label="كلمة المرور" type="password" required autoComplete="current-password" dir="ltr" />
        <div className="text-start text-sm">
          <Link href="/forgot" className="font-medium text-brand-dark hover:underline">
            نسيت كلمة المرور؟
          </Link>
        </div>
        <SubmitButton className="w-full">دخول</SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-mut">
        ليس لديك حساب؟{" "}
        <Link href={reg} className="font-bold text-brand-dark hover:underline">
          أنشئ حساباً
        </Link>
      </p>
    </>
  );
}
