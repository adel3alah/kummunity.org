import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { btnPrimaryCls } from "@/components/ui";

export default async function WelcomePage() {
  const { user } = await getUser();
  if (user.memberships.length) redirect("/app");
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-neutral-200 bg-white p-8 text-center">
      <h1 className="text-3xl font-bold">أهلاً {user.name}</h1>
      <p className="mt-3 leading-relaxed text-mut">
        حسابك جاهز، لكنه غير مرتبط بأي منظمة بعد. أنشئ منظمتك الآن، أو اطلب من مالك منظمة قائمة أن يدعوك إلى فريقها عبر بريدك
        <b dir="ltr" className="mx-1 text-ink">{user.email}</b>.
      </p>
      <Link href="/orgs/new" className={`${btnPrimaryCls} mt-6`}>+ إنشاء منظمة</Link>
    </div>
  );
}
