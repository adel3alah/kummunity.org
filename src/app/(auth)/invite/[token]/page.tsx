import Link from "next/link";
import { db } from "@/lib/db";
import { ROLE_AR } from "@/lib/auth";
import { readSession } from "@/lib/session";
import { acceptInviteAction } from "@/app/actions/auth";
import { Note, SubmitButton, btnCls, btnPrimaryCls } from "@/components/ui";

export default async function InvitePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ error?: string }> }) {
  const { token } = await params;
  const { error } = await searchParams;
  const inv = await db.invitation.findUnique({ where: { token }, include: { organization: true } });
  if (!inv || inv.acceptedAt || error)
    return (
      <>
        <h1 className="mb-4 text-3xl font-bold">الدعوة غير صالحة</h1>
        <Note>هذه الدعوة استُخدمت من قبل أو أُلغيت. اطلب من مالك المنظمة دعوة جديدة.</Note>
        <Link href="/login" className="font-bold text-brand-dark hover:underline">تسجيل الدخول</Link>
      </>
    );
  const session = await readSession();
  const t = encodeURIComponent(token);
  return (
    <>
      <h1 className="mb-2 text-3xl font-bold">دعوة للانضمام</h1>
      <p className="mb-6 leading-relaxed text-mut">
        أنت مدعو إلى فريق <b className="text-ink">«{inv.organization.name}»</b> بصلاحية <b className="text-ink">«{ROLE_AR[inv.role]}»</b>.
      </p>
      {session ? (
        <form action={acceptInviteAction}>
          <input type="hidden" name="token" value={token} />
          <SubmitButton className="w-full">قبول الدعوة</SubmitButton>
        </form>
      ) : (
        <div className="grid gap-3">
          <Link href={`/register?invite=${t}`} className={btnPrimaryCls}>إنشاء حساب والانضمام</Link>
          <Link href={`/login?invite=${t}`} className={btnCls}>لدي حساب: سجّل الدخول</Link>
        </div>
      )}
    </>
  );
}
