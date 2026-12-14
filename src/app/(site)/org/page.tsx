import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getUser, ROLE_AR } from "@/lib/auth";
import { appUrl } from "@/lib/mail";
import { cancelInvite, deleteOrg, inviteMember, removeMember, resendInvite, setRole, updateOrg } from "@/app/actions/org";
import { Field, Label, Note, SubmitButton, btnCls, inputCls } from "@/components/ui";
import Card from "@/components/Card";
import LogoUpload from "@/components/LogoUpload";
import type { Role } from "@/generated/prisma/client";

const MSG: Record<string, [string, "ok" | "err" | "info"]> = {
  logoErr: ["تعذر حفظ الشعار: الصورة غير صالحة أو كبيرة جداً.", "err"],
  saved: ["حُفظ التعديل.", "ok"],
  invited: ["أُرسلت الدعوة إلى بريد الزميل.", "ok"],
  resent: ["أُعيد إرسال الدعوة إلى بريد الزميل.", "ok"],
  invitedNoMail: ["أُنشئت الدعوة. خدمة البريد غير مفعّلة بعد، فانسخ رابط الدعوة من القائمة أدناه وأرسله للزميل بنفسك.", "info"],
  email: ["البريد الإلكتروني غير صحيح.", "err"],
  member: ["صاحب هذا البريد عضو في الفريق من قبل.", "err"],
  lastOwner: ["لا يمكن إزالة آخر مالك أو تغيير صلاحيته. أضف مالكاً آخر أولاً.", "err"],
  invalid: ["تحقق من الحقول: اسم المنظمة حرفان على الأقل.", "err"],
  logo: ["حُفظ شعار المنظمة.", "ok"],
  confirm: ["لم تُحذف المنظمة: الاسم الذي كتبته لا يطابق اسمها تماماً.", "err"],
};
const ROLE_HELP: Record<Role, string> = {
  OWNER: "كل الصلاحيات، وإدارة الفريق وملف المنظمة",
  EDITOR: "يضيف المستندات ويعدّل القيم والمصادر",
  VIEWER: "يقرأ النماذج ويتتبع المصادر فقط",
};
const ORDER: Role[] = ["OWNER", "EDITOR", "VIEWER"];

export default async function OrgPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { user, session } = await getUser();
  const sp = await searchParams;
  const id = sp.id || session.orgId || user.memberships[0]?.organizationId;
  const mine = user.memberships.find((m) => m.organizationId === id);
  if (!mine) notFound();
  const org = await db.organization.findUniqueOrThrow({
    where: { id },
    include: {
      members: { include: { user: true }, orderBy: { createdAt: "asc" } },
      invitations: { where: { acceptedAt: null }, orderBy: { createdAt: "desc" } },
      _count: { select: { documents: true, forms: true } },
    },
  });
  const own = mine.role === "OWNER";
  const m = MSG[sp.ok ?? sp.error ?? ""];
  const members = [...org.members].sort((a, b) => ORDER.indexOf(a.role) - ORDER.indexOf(b.role));
  const F = (k: keyof typeof org, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <Field id={k} label={label} defaultValue={(org[k] as string | null) ?? ""} disabled={!own} {...extra} />
  );

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        {org.logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={org.logo} alt="" className="size-16 rounded-xl border border-neutral-200 bg-white object-contain p-1" />
        )}
        <div className="flex-1">
          <p className="text-sm font-medium text-brand-dark">ملف المنظمة</p>
          <h1 className="text-3xl font-bold">{org.name}</h1>
          <p className="mt-1 text-sm text-mut">
            {org._count.documents} مستنداً · {org._count.forms} نموذجاً معبّأ · {org.members.length} عضواً · صلاحيتك: {ROLE_AR[mine.role]}
          </p>
        </div>
      </div>
      {m && <Note kind={m[1]}>{m[0]}</Note>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="space-y-6">
        {own && (
          <Card title="شعار المنظمة">
            <LogoUpload orgId={org.id} current={org.logo} name={org.name} />
          </Card>
        )}
        <Card title="بيانات المنظمة" sub={own ? "تظهر في بطاقة المنظمة وتقاريرها." : "يعدّلها مالك المنظمة."}>
          <form action={updateOrg} className="grid gap-4 sm:grid-cols-2">
            <input type="hidden" name="orgId" value={org.id} />
            <div className="sm:col-span-2">{F("name", "اسم المنظمة", { required: true })}</div>
            {F("short", "الاسم المختصر")}
            {F("city", "المقر")}
            <div className="sm:col-span-2">{F("field", "مجال العمل")}</div>
            {F("license", "رقم الترخيص")}
            {F("founded", "تاريخ التأسيس")}
            {F("fiscalYear", "السنة المالية")}
            {F("planPeriod", "فترة الخطة الاستراتيجية")}
            <div className="sm:col-span-2">{F("website", "الموقع الإلكتروني", { dir: "ltr" })}</div>
            {own && <div className="sm:col-span-2"><SubmitButton>حفظ بيانات المنظمة</SubmitButton></div>}
          </form>
        </Card>
        </div>

        <div className="space-y-6">
          <Card title={`الفريق (${org.members.length})`}>
            <div className="divide-y divide-neutral-100">
              {members.map((x) => (
                <div key={x.id} className="flex flex-wrap items-center gap-3 py-3">
                  {x.user.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={x.user.avatar} alt="" className="size-9 rounded-full object-cover" />
                  ) : (
                    <span className="inline-flex size-9 items-center justify-center rounded-full bg-brand-soft font-bold text-brand-dark">
                      {x.user.name.trim().slice(0, 1)}
                    </span>
                  )}
                  <div className="min-w-40 flex-1 leading-tight">
                    <b>{x.user.name}</b> {x.userId === user.id && <span className="text-xs text-mut">(أنت)</span>}
                    <span className="block text-xs text-mut" dir="ltr" style={{ textAlign: "right" }}>{x.user.email}</span>
                  </div>
                  {own && x.userId !== user.id ? (
                    <div className="flex gap-2">
                      <form action={setRole} className="flex gap-2">
                        <input type="hidden" name="orgId" value={org.id} />
                        <input type="hidden" name="userId" value={x.userId} />
                        <select name="role" defaultValue={x.role} aria-label="الصلاحية" className={`${inputCls} !w-auto`}>
                          {ORDER.map((r) => <option key={r} value={r}>{ROLE_AR[r]}</option>)}
                        </select>
                        <button className={btnCls}>حفظ</button>
                      </form>
                      <form action={removeMember}>
                        <input type="hidden" name="orgId" value={org.id} />
                        <input type="hidden" name="userId" value={x.userId} />
                        <button className={`${btnCls} text-red-700`}>إزالة</button>
                      </form>
                    </div>
                  ) : (
                    <span className="rounded-full bg-paper px-3 py-1 text-sm">{ROLE_AR[x.role]}</span>
                  )}
                </div>
              ))}
            </div>
          </Card>

          {own && (
            <Card title="دعوة زميل" sub="تصله رسالة فيها رابط للانضمام. إن لم يكن له حساب أنشأه من الرابط نفسه.">
              <form action={inviteMember} className="space-y-4">
                <input type="hidden" name="orgId" value={org.id} />
                <Field id="email" label="البريد الإلكتروني للزميل" type="email" required dir="ltr" />
                <div>
                  <Label htmlFor="role">الصلاحية</Label>
                  <select id="role" name="role" defaultValue="EDITOR" className={inputCls}>
                    {ORDER.map((r) => <option key={r} value={r}>{ROLE_AR[r]}: {ROLE_HELP[r]}</option>)}
                  </select>
                </div>
                <SubmitButton>إرسال الدعوة</SubmitButton>
              </form>
              {org.invitations.length > 0 && (
                <div className="mt-6">
                  <h3 className="mb-2 font-bold">دعوات بانتظار القبول</h3>
                  {org.invitations.map((i) => (
                    <div key={i.id} className="mb-2 rounded-lg border border-neutral-200 p-3 text-sm">
                      <div className="flex flex-wrap items-center gap-2">
                        <b dir="ltr">{i.email}</b>
                        <span className="rounded-full bg-paper px-2 py-0.5 text-xs">{ROLE_AR[i.role]}</span>
                        <form action={resendInvite} className="ms-auto">
                          <input type="hidden" name="orgId" value={org.id} />
                          <input type="hidden" name="id" value={i.id} />
                          <button className="text-brand-dark hover:underline">إعادة الإرسال</button>
                        </form>
                        <form action={cancelInvite}>
                          <input type="hidden" name="orgId" value={org.id} />
                          <input type="hidden" name="id" value={i.id} />
                          <button className="text-red-700 hover:underline">إلغاء</button>
                        </form>
                      </div>
                      <input readOnly dir="ltr" value={`${appUrl()}/invite/${i.token}`} aria-label="رابط الدعوة" className="mt-2 w-full rounded border border-neutral-200 bg-paper px-2 py-1 text-xs" />
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {own && (
            <section id="delete" className="scroll-mt-24 rounded-2xl border border-red-200 bg-white p-6">
              <h2 className="text-xl font-bold text-red-800">حذف المنظمة</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-700">
                يحذف المنظمة نهائياً مع كل ما فيها: {org._count.documents} مستنداً، و{org._count.forms} نموذجاً معبّأً، وفريقها
                ({org.members.length} عضواً)، والدعوات، وسجل التغييرات. لا يمكن التراجع عن الحذف.
              </p>
              <form action={deleteOrg} className="mt-4 space-y-3">
                <input type="hidden" name="orgId" value={org.id} />
                <Label htmlFor="confirm">للتأكيد اكتب اسم المنظمة كما هو: «{org.name}»</Label>
                <input id="confirm" name="confirm" required autoComplete="off" className={inputCls} />
                <button className="inline-flex min-h-11 items-center rounded-lg bg-red-700 px-5 font-bold text-white hover:bg-red-800">
                  حذف المنظمة نهائياً
                </button>
              </form>
            </section>
          )}

          {!own && (
            <form action={removeMember}>
              <input type="hidden" name="orgId" value={org.id} />
              <input type="hidden" name="userId" value={user.id} />
              <button className={`${btnCls} text-red-700`}>مغادرة هذه المنظمة</button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
