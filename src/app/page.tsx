import Link from "next/link";
import { readSession } from "@/lib/session";
import { Mark, Rights, btnPrimaryCls } from "@/components/ui";

const STEPS = [
  ["اجمع مستندات المنظمة", "الخطة الاستراتيجية، والموازنة، والقوائم المالية المراجعة، والتقارير السنوية والربعية، وتقارير المانحين، برابط من Google Drive أو غيره، مصنفة وفق قائمة المتطلبات."],
  ["عبّئ النماذج واربط كل رقم بصفحته", "كل خانة تُدخلها تحمل مصدرها: الوثيقة، ورقم الصفحة، والسطر الذي يثبتها. وما كان تقديراً تحليلياً يُوسم بذلك صراحة."],
  ["اقرأ النتائج وتتبّع أي رقم", "تُحسب النسب والإجماليات والفجوات ونقاط التعادل تلقائياً، وكل رقم محسوب يعرض معادلته والأرقام الداخلة فيه حتى آخر صفحة استند إليها."],
];
const OSI = [
  ["O", "التشغيل", "تكاليف البقاء: الإدارة والمقر والأنظمة والحوكمة. لا يغطيها إلا الدخل غير المقيد، ومستهدفها الحقيقي أن يغطيها الدخل الذاتي."],
  ["S", "الخدمات", "التكاليف المباشرة للبرامج والمشاريع، مع ما يُحمّل عليها من بنود التشغيل بمنهجية معلنة. يغطيها الدخل المقيد وفائض التشغيل."],
  ["I", "الأثر", "بعد تغطية المرحلتين يُوجّه الفائض المتكرر إلى التوسع والابتكار والاستثمار في القضية الأساسية للمنظمة."],
];
const FORMS = [
  ["أولاً · أ-1 إلى أ-5", "الاستراتيجية من منظور الاستدامة", "الغاية والرؤية والرسالة، والقيم، والركائز والمؤشرات، والمبادرات، وملخص التبني."],
  ["ثانياً · ب-1", "منظومة الخدمات المتكاملة", "ما قبل الخدمة وما بعدها، والشركاء، ومن يملك المصلحة والاستعداد للدفع، وفرص الدخل."],
  ["ثالثاً · ج-1 و ج-2", "تشخيص مصادر الدخل", "الموقع على طيف الدخل، والدخل الذاتي وغير الذاتي، والمقيد وغير المقيد، ودرجة التركز."],
  ["رابعاً · د-1 و د-2", "واقع الخدمات وتكاليفها", "ارتباط كل خدمة بالأهداف، ونمطها، ومستفيدوها، وتكاليف الخدمات المطلوب تغطيتها سنوياً (S)."],
  ["خامساً · هـ-1 إلى هـ-5", "التكاليف والفجوة ونقاط التعادل", "فصل التشغيل عن الخدمات، والفجوة حسب مراحل OSI، ونقطة التعادل التشغيلية المستدامة."],
  ["سادساً · و-1 إلى و-3", "الاستثمارات والأصول", "حصر الأصول وحالتها وعائدها، وتوزيعها على مراحل OSI، والعائد المحتمل عند تفعيلها."],
];
const STATS = [
  ["19", "نموذج عمل من بطاقة المنظمة إلى توزيع الاستثمارات"],
  ["6", "مراحل تحليل تنتقل نتائج كل منها إلى التي تليها"],
  ["3", "مراحل في نموذج OSI: التشغيل، والخدمات، والأثر"],
  ["∞", "منظمات في منصة واحدة، لكل منها مستنداتها ونماذجها"],
];

function Source({ page, doc, note }: { page: string; doc: string; note: string }) {
  return (
    <div className="mt-3 rounded-lg border-s-[3px] border-brand bg-white/[0.06] p-3 text-sm">
      <b>{doc}</b>
      <span className="ms-2 rounded bg-brand px-1.5 text-xs font-bold text-ink">{page}</span>
      <p className="mt-1 text-neutral-300">{note}</p>
    </div>
  );
}

export default async function Home() {
  const signedIn = !!(await readSession());
  const cta = signedIn ? "/app" : "/register";
  return (
    <div className="bg-white">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/95 text-white backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Mark />
            <b className="hidden sm:inline">منصة تحليل الاستدامة المالية</b>
          </Link>
          <nav className="ms-auto hidden items-center gap-6 text-sm text-neutral-300 md:flex">
            <a href="#how" className="hover:text-white">كيف تعمل</a>
            <a href="#trace" className="hover:text-white">تتبّع المصدر</a>
            <a href="#forms" className="hover:text-white">النماذج</a>
          </nav>
          {!signedIn && <Link href="/login" className="text-sm font-medium hover:text-brand md:ms-0 ms-auto">تسجيل الدخول</Link>}
          <Link href="/app" className={`${btnPrimaryCls} !min-h-10 text-sm`}>افتح المنصة</Link>
        </div>
      </header>

      <section className="bg-dots relative overflow-hidden bg-ink text-white">
        <div className="absolute -top-40 -start-40 size-[36rem] rounded-full bg-brand/20 blur-[120px]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:py-28">
          <div>
            <p className="font-medium text-brand">للمنظمات غير الربحية وأخصائيي الاستدامة والاستثمار</p>
            <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl">كل رقم في تحليل الاستدامة يعرف من أين جاء</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-neutral-300">
              تجمع المنصة مستندات المنظمة، وتحوّلها إلى نماذج OSI كاملة: مصادر الدخل، وتكاليف الخدمات والتشغيل، والفجوة ونقاط التعادل، والأصول والاستثمارات. انقر أي رقم لترى الوثيقة والصفحة التي جاء منها، أو المعادلة التي حسبته.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={cta} className={btnPrimaryCls}>ابدأ التحليل</Link>
              <a href="#how" className="inline-flex min-h-11 items-center rounded-lg border border-white/20 px-5 font-medium hover:border-brand">شاهد كيف تعمل</a>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl">
            <p className="text-sm text-neutral-400">و-1 · إجمالي الأصول</p>
            <p className="mt-1 text-4xl font-bold text-brand" dir="ltr" style={{ textAlign: "right" }}>2,750,000</p>
            <p className="mt-3 text-sm text-neutral-300"><b className="text-white">المعادلة:</b> مجموع إجماليات فئات الأصول الأربع</p>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between rounded-lg bg-white/[0.06] px-3 py-2"><span>المبنى الاستثماري وأرضه</span><b dir="ltr">1,200,000</b></div>
              <div className="flex justify-between rounded-lg bg-white/[0.06] px-3 py-2"><span>أرض متبرع بها</span><b dir="ltr">650,000</b></div>
            </div>
            <Source page="ص 42" doc="القوائم المالية المراجعة" note="إيضاح (6): الأراضي 900,000، والمباني بصافي قيمة دفترية 950,000" />
            <p className="mt-4 text-xs text-neutral-500">مثال توضيحي بأرقام افتراضية</p>
          </div>
        </div>
      </section>

      <section className="border-b border-neutral-200 bg-paper">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {STATS.map(([n, t]) => (
            <div key={t}>
              <b className="text-4xl text-brand-dark">{n}</b>
              <p className="mt-1 text-sm leading-relaxed text-mut">{t}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
        <h2 className="text-3xl font-bold sm:text-4xl">من المستند إلى القرار في ثلاث خطوات</h2>
        <p className="mt-3 text-lg text-mut">المنصة لا تكتفي بعرض النتيجة؛ هي تحفظ الطريق الذي وصلت به إليها.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map(([t, d], i) => (
            <div key={t} className="rounded-2xl border border-neutral-200 p-6">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-brand-soft font-bold text-brand-dark">{i + 1}</span>
              <h3 className="mt-4 text-xl font-bold">{t}</h3>
              <p className="mt-2 leading-relaxed text-mut">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="trace" className="scroll-mt-20 bg-ink text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold sm:text-4xl">رقم بلا مصدر لا يدخل التقرير</h2>
            <p className="mt-4 text-lg leading-relaxed text-neutral-300">
              حين يسأل مجلس الإدارة أو المانح «من أين جاء هذا الرقم؟» يكون الجواب نقرة واحدة. انقر أي رقم أو نص لترى الوثيقة والصفحة التي جاء منها؛ والرقم الأخضر يعني أنه محسوب ويمكن فتح معادلته.
            </p>
            <ul className="mt-6 space-y-3 text-neutral-200">
              {["كل مستند يعرض الأرقام المستخرجة منه وصفحاتها", "كل رقم محسوب يجمع قائمة المستندات التي يستند إليها", "التقديرات التحليلية تظهر منفصلة عن الأرقام الموثقة"].map((x) => (
                <li key={x} className="flex gap-3"><span className="mt-2 size-2 shrink-0 rounded-full bg-brand" />{x}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <p className="text-sm text-neutral-400">تغطية O بالدخل الذاتي</p>
            <p className="mt-1 text-4xl font-bold text-brand">114.3%</p>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between rounded-lg bg-white/[0.06] px-3 py-2"><span>الدخل الذاتي: إيجارات + خدمات وبرامج مدفوعة</span><b dir="ltr">320,000</b></div>
              <div className="flex justify-between rounded-lg bg-white/[0.06] px-3 py-2"><span>صافي التكاليف التشغيلية O</span><b dir="ltr">280,000</b></div>
            </div>
            <Source page="ص 47" doc="القوائم المالية المراجعة" note="إيضاح (12): إيجارات 140,000 وإيرادات البرامج المدفوعة 180,000" />
            <p className="mt-4 text-xs text-neutral-500">مثال توضيحي بأرقام افتراضية</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="text-3xl font-bold sm:text-4xl">نموذج OSI في قلب المنصة</h2>
        <p className="mt-3 text-lg text-mut">تغطي المنظمة تشغيلها أولاً، ثم خدماتها، ثم توجّه الفائض إلى تعميق أثرها. المنصة تقيس كل مرحلة بالدخل الذي يناسبها.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {OSI.map(([k, t, d]) => (
            <div key={k} className="rounded-2xl bg-paper p-6">
              <span className="text-5xl font-extrabold text-brand">{k}</span>
              <h3 className="mt-3 text-xl font-bold">{t}</h3>
              <p className="mt-2 leading-relaxed text-mut">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="forms" className="scroll-mt-20 border-t border-neutral-200 bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="text-3xl font-bold sm:text-4xl">النماذج الستة كما في الدليل</h2>
          <p className="mt-3 text-lg text-mut">مبنية على مادة «أخصائي الاستدامة والاستثمار في المنظمات غير الربحية»، بنفس أعمدة ملحق نماذج العمل.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FORMS.map(([k, t, d]) => (
              <div key={t} className="rounded-2xl border border-neutral-200 bg-white p-5">
                <p className="text-sm font-medium text-brand-dark">{k}</p>
                <h3 className="mt-1.5 text-lg font-bold">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mut">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="grid items-center gap-8 rounded-3xl border border-neutral-200 p-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:p-12">
          <div>
            <h2 className="text-3xl font-bold">منصة واحدة لكل المنظمات التي تعمل معها</h2>
            <p className="mt-3 text-lg leading-relaxed text-mut">
              أضف منظمة جديدة بنقرة، فتحصل على مكتبة مستندات خاصة بها ونماذج فارغة جاهزة. ادعُ فريقك بصلاحيات مالك ومحرر ومطّلع، واعملوا على البيانات نفسها، مع سجل لكل تعديل.
            </p>
          </div>
          <div className="space-y-3">
            <div className="rounded-xl border border-brand/30 bg-brand-soft p-4"><b>منظمتك الأولى</b><p className="text-sm text-brand-dark">مكتبة مستندات ونماذج OSI مكتملة</p></div>
            <div className="rounded-xl border border-dashed border-neutral-300 p-4 text-mut"><b className="text-ink">+ منظمة جديدة</b><p className="text-sm">مستندات ونماذج فارغة</p></div>
          </div>
        </div>
      </section>

      <section className="bg-brand">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-6 px-4 py-14 sm:px-6">
          <h2 className="flex-1 text-2xl font-bold text-ink sm:text-3xl">ابدأ بمستنداتك، وانتهِ بتحليل يمكن الدفاع عن كل رقم فيه</h2>
          <Link href={cta} className="inline-flex min-h-12 items-center rounded-lg bg-ink px-6 font-bold text-white hover:bg-neutral-800">افتح المنصة</Link>
        </div>
      </section>

      <footer className="bg-ink text-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-6 sm:px-6">
          <span className="text-neutral-400">منصة تحليل الاستدامة المالية · نماذج OSI</span>
          <span className="ms-auto"><Rights /></span>
        </div>
      </footer>
    </div>
  );
}
