import Link from "next/link";
import { register } from "@/app/actions/auth";
import { db } from "@/lib/db";
import { ROLE_AR } from "@/lib/auth";
import { Field, Note, SubmitButton } from "@/components/ui";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { error, invite } = await searchParams;
  const inv = invite ? await db.invitation.findUnique({ where: { token: invite }, include: { organization: true } }) : null;
  const valid = inv && !inv.acceptedAt;
  return (
    <>
      <h1 className="mb-2 text-3xl font-bold">إنشاء حساب</h1>
      {valid ? (
        <Note kind="ok">
          أنت مدعو للانضمام إلى «{inv.organization.name}» بصلاحية «{ROLE_AR[inv.role]}».
        </Note>
      ) : (
        <p className="mb-6 text-mut">أنشئ حسابك، وأضف منظمتك الأولى إن أردت.</p>
      )}
      {error === "taken" && (
        <Note>
          هذا البريد مسجّل من قبل. <Link href={invite ? `/login?invite=${invite}` : "/login"} className="font-bold underline">سجّل الدخول</Link>
        </Note>
      )}
      {error === "invalid" && <Note>تحقق من البيانات: الاسم حرفان على الأقل، وكلمة المرور 8 أحرف على الأقل.</Note>}
      <form action={register} className="space-y-4">
        {valid && <input type="hidden" name="invite" value={invite} />}
        <Field id="name" label="الاسم الكامل" required minLength={2} autoComplete="name" />
        <Field id="email" label="البريد الإلكتروني" type="email" required autoComplete="email" dir="ltr" defaultValue={valid ? inv.email : undefined} />
        <Field id="password" label="كلمة المرور (8 أحرف على الأقل)" type="password" required minLength={8} autoComplete="new-password" dir="ltr" />
        {!valid && <Field id="orgName" label="اسم منظمتك (اختياري)" placeholder="يمكنك إضافتها لاحقاً" />}
        <SubmitButton className="w-full">إنشاء الحساب</SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-mut">
        لديك حساب؟{" "}
        <Link href={invite ? `/login?invite=${invite}` : "/login"} className="font-bold text-brand-dark hover:underline">
          سجّل الدخول
        </Link>
      </p>
    </>
  );
}
