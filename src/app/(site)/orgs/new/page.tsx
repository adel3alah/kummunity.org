import { createOrg } from "@/app/actions/org";
import { getUser } from "@/lib/auth";
import { Field, Note, SubmitButton } from "@/components/ui";
import Card from "@/components/Card";

export default async function NewOrgPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await getUser();
  const { error } = await searchParams;
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-6 text-3xl font-bold">منظمة جديدة</h1>
      {error && <Note>اسم المنظمة حرفان على الأقل.</Note>}
      <Card title="بيانات أساسية" sub="تحصل المنظمة على مكتبة مستندات ونماذج OSI فارغة، وتكون أنت مالكها.">
        <form action={createOrg} className="space-y-4">
          <Field id="name" label="اسم المنظمة" required minLength={2} />
          <Field id="short" label="الاسم المختصر" />
          <Field id="city" label="المدينة" />
          <SubmitButton>إنشاء المنظمة</SubmitButton>
        </form>
      </Card>
    </div>
  );
}
