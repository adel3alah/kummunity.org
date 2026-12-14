import Link from "next/link";
import { getUser, ROLE_AR } from "@/lib/auth";
import { changePassword, updateProfile } from "@/app/actions/auth";
import { switchOrg } from "@/app/actions/org";
import { Field, Note, SubmitButton, btnCls } from "@/components/ui";
import Card from "@/components/Card";
import AvatarUpload from "@/components/AvatarUpload";

const MSG: Record<string, [string, "ok" | "err"]> = {
  profile: ["حُفظت بيانات الملف الشخصي.", "ok"],
  password: ["تغيّرت كلمة المرور.", "ok"],
  deleted: ["حُذفت المنظمة نهائياً.", "ok"],
  avatar: ["حُفظت الصورة الشخصية.", "ok"],
  avatarRemoved: ["أُزيلت الصورة الشخصية.", "ok"],
  name: ["الاسم حرفان على الأقل.", "err"],
  short: ["كلمة المرور الجديدة 8 أحرف على الأقل.", "err"],
  mismatch: ["كلمتا المرور الجديدتان غير متطابقتين.", "err"],
  wrong: ["كلمة المرور الحالية غير صحيحة.", "err"],
  avatar_err: ["تعذر حفظ الصورة: الملف غير صالح أو كبير جداً.", "err"],
};

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const { user } = await getUser();
  const sp = await searchParams;
  const m = MSG[sp.ok ?? (sp.error === "avatar" ? "avatar_err" : sp.error) ?? ""];
  return (
    <>
      <h1 className="mb-1 text-3xl font-bold">الملف الشخصي</h1>
      <p className="mb-6 text-mut" dir="ltr" style={{ textAlign: "right" }}>{user.email}</p>
      {m && <Note kind={m[1]}>{m[0]}</Note>}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="lg:col-span-2">
          <Card title="الصورة الشخصية">
            <AvatarUpload current={user.avatar} name={user.name} />
          </Card>
        </div>
        <Card title="بياناتك" sub="يظهر اسمك لزملائك في الفريق وفي سجل التغييرات.">
          <form action={updateProfile} className="space-y-4">
            <Field id="name" label="الاسم الكامل" required defaultValue={user.name} />
            <Field id="title" label="المسمى الوظيفي" defaultValue={user.title ?? ""} placeholder="مثال: أخصائي استدامة واستثمار" />
            <Field id="phone" label="الجوال" dir="ltr" defaultValue={user.phone ?? ""} />
            <SubmitButton>حفظ</SubmitButton>
          </form>
        </Card>
        <Card title="كلمة المرور">
          <form action={changePassword} className="space-y-4">
            <Field id="current" label="كلمة المرور الحالية" type="password" required dir="ltr" autoComplete="current-password" />
            <Field id="next" label="كلمة المرور الجديدة" type="password" required minLength={8} dir="ltr" autoComplete="new-password" />
            <Field id="confirm" label="تأكيد كلمة المرور الجديدة" type="password" required minLength={8} dir="ltr" autoComplete="new-password" />
            <SubmitButton>تغيير كلمة المرور</SubmitButton>
          </form>
        </Card>
        <div className="lg:col-span-2">
          <Card title={`منظماتي (${user.memberships.length})`} sub="المنظمات التي أنت عضو في فريقها، وصلاحيتك في كل منها.">
            <div className="divide-y divide-neutral-100">
              {user.memberships.map((x) => (
                <div key={x.id} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="flex-1">
                    <b>{x.organization.name}</b>
                    <span className="ms-2 rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-medium text-brand-dark">{ROLE_AR[x.role]}</span>
                  </div>
                  <form action={switchOrg}>
                    <input type="hidden" name="orgId" value={x.organizationId} />
                    <button className={btnCls}>فتح في المنصة</button>
                  </form>
                  <form action={switchOrg}>
                    <input type="hidden" name="orgId" value={x.organizationId} />
                    <input type="hidden" name="to" value="org" />
                    <button className={btnCls}>ملف المنظمة</button>
                  </form>
                  {x.role === "OWNER" && (
                    <Link href={`/org?id=${x.organizationId}#delete`} className={`${btnCls} text-red-700`}>
                      حذف
                    </Link>
                  )}
                </div>
              ))}
            </div>
            <Link href="/orgs/new" className={`${btnCls} mt-4`}>+ منظمة جديدة</Link>
          </Card>
        </div>
      </div>
    </>
  );
}
