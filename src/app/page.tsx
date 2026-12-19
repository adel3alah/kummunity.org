import Link from "next/link";
import { redirect } from "next/navigation";
import "@fontsource/noto-kufi-arabic/arabic-700.css";
import "@fontsource/noto-kufi-arabic/arabic-800.css";
import "./landing.css";
import { readSession } from "@/lib/session";
import { Rights } from "@/components/ui";
import { LegalLinks } from "@/components/LegalLinks";
import { ChatBubble } from "@/components/ChatBubble";

/* Illustrative figures only; they are not taken from any organisation on the platform. */
const RINGS = [
  { k: "I", label: "الأثر", pct: 36, r: 172 },
  { k: "S", label: "الخدمات", pct: 82, r: 128 },
  { k: "O", label: "التشغيل", pct: 100, r: 84 },
];

const ROOT_DOCS = [
  { t: "القوائم المالية المراجعة", p: "ص 42", x: 326 },
  { t: "الموازنة التقديرية", p: "ص 7", x: 164 },
  { t: "التقرير السنوي", p: "ص 18", x: 2 },
];

const STEPS = [
  ["اجمع مستندات المنظمة", "الخطة الاستراتيجية والموازنة والقوائم المالية المراجعة والتقارير السنوية وتقارير المانحين، كلٌّ في تصنيفه وبسنواته."],
  ["اربط كل رقم بصفحته", "كل خانة تُدخلها تحمل مصدرها: الوثيقة ورقم الصفحة والسطر الذي يثبتها. وما كان تقديراً تحليلياً يُوسم بذلك."],
  ["اقرأ النتائج وصمّم", "تُحسب النسب والفجوات ونقاط التعادل وتغطية مراحل OSI تلقائياً، ثم تُبنى الإسقاطات الخمسية على افتراضات موثّقة. ويعرض كل رقم محسوب معادلته والأرقام الداخلة فيها."],
];

const STAGES: [string, string, string, string?][] = [
  ["أولاً", "الاستراتيجية من منظور الاستدامة", "الغاية والرؤية والرسالة، والقيم، والركائز والمؤشرات، والمبادرات، وتوزيع مشاريع سنة التحليل على الركائز.", "التشخيص"],
  ["ثانياً", "منظومة الخدمات المتكاملة", "ما قبل الخدمة وما بعدها، والشركاء، ومن يملك المصلحة والاستعداد للدفع."],
  ["ثالثاً", "تشخيص مصادر الدخل", "الموقع على طيف الدخل، والذاتي وغير الذاتي، والمقيد وغير المقيد، وخصائص كل مصدر ودرجة التركز."],
  ["رابعاً", "واقع الخدمات وتكاليفها", "ارتباط كل خدمة بالأهداف ونمطها ومستفيدوها، وتكاليف الخدمات السنوية (S)."],
  ["خامساً", "التكاليف والفجوة ونقاط التعادل", "فصل التشغيل عن الخدمات، والفجوة حسب مراحل OSI، ونقطة التعادل التشغيلية بصافي الدخل الذاتي."],
  ["سادساً", "الاستثمارات والأصول", "حصر الأصول وحالتها وعائدها، وتوزيعها على المراحل، والعائد المحتمل عند تفعيلها."],
  ["سابعاً", "قراءة الوضع على مراحل OSI", "ما يغطيه الدخل الحالي من التشغيل والخدمات وما يبقى فجوة، والفائض المتاح للأثر، في تقرير يكتب فيه الأخصائي تعليقه تحت كل قراءة.", "القراءة"],
  ["ثامناً", "تطوير نموذج الاستدامة", "تصحيح خط الأساس، ومزيج الدخل المستهدف، والافتراضات بثلاثة سيناريوهات، والإسقاطات الخمسية، وجدوى المشروعات، والسيولة الشهرية للسنة الأولى. مقترح قيد النقاش.", "التصميم"],
  ["تاسعاً", "الممكنات وخطة الطوارئ", "الحوكمة والأنظمة والكفاءات والشراكات التي يحتاجها التنفيذ، ونقطة تحفيز وإجراء جاهز لكل مؤشر حرج."],
];

function GrowthRings() {
  const cx = 240;
  const cy = 210;
  return (
    <svg viewBox="0 0 480 520" className="rings" role="img" aria-labelledby="rings-t">
      <title id="rings-t">حلقات نمو المنظمة: التشغيل مغطى بالكامل، والخدمات 82٪، والأثر 36٪، وجذورها مستندات المنظمة</title>
      {/* roots: documents feeding the analysis */}
      <g className="roots" fill="none" strokeLinecap="round">
        {ROOT_DOCS.map((d, i) => (
          <path key={d.t} d={`M${cx} ${cy + 40} C ${cx} ${cy + 160}, ${d.x + 76} ${cy + 150}, ${d.x + 76} ${cy + 238}`} style={{ animationDelay: `${0.9 + i * 0.15}s` }} />
        ))}
      </g>
      {RINGS.map((r, i) => (
        <g key={r.k}>
          <circle cx={cx} cy={cy} r={r.r} className="track" />
          <circle
            cx={cx}
            cy={cy}
            r={r.r}
            pathLength={100}
            className={`arc arc-${r.k}`}
            style={{ strokeDasharray: `${r.pct} 100`, animationDelay: `${0.15 + i * 0.25}s` }}
            transform={`rotate(${r.pct === 100 ? -90 : -66} ${cx} ${cy})`}
          />
        </g>
      ))}
      <circle cx={cx} cy={cy} r={46} className="core" />
      <text x={cx} y={cy - 4} textAnchor="middle" className="core-k">OSI</text>
      <text x={cx} y={cy + 20} textAnchor="middle" className="core-l">منظمتك</text>
      {RINGS.map((r) => (
        <g key={`l-${r.k}`} className={`ring-label rl-${r.k}`}>
          <text x={cx} y={cy - r.r + 5} textAnchor="middle">
            {r.label} {r.pct === 100 ? "مغطّى" : `${r.pct}٪`}
          </text>
        </g>
      ))}
      {ROOT_DOCS.map((d) => (
        <g key={`d-${d.t}`} className="doc-chip">
          <rect x={d.x} y={cy + 238} width={152} height={58} rx={10} />
          <text x={d.x + 140} y={cy + 262} textAnchor="start" className="doc-t">{d.t}</text>
          <text x={d.x + 140} y={cy + 283} textAnchor="start" className="doc-p">{d.p}</text>
        </g>
      ))}
    </svg>
  );
}

function Leaf({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 64 40" className={`leaf ${flip ? "flip" : ""}`} aria-hidden="true">
      <path d="M2 20 C 18 0, 46 0, 62 20 C 46 40, 18 40, 2 20 Z" />
      <path d="M4 20 H 58" className="vein" />
    </svg>
  );
}

export default async function Home() {
  // Signed-in users never land here: their home is the platform dashboard.
  if (await readSession()) redirect("/app");
  const signedIn = false;
  const cta = signedIn ? "/app" : "/register";
  return (
    <div className="lp">
      <header className="lp-nav">
        <div className="lp-wrap lp-nav-in">
          <Link href="/" className="lp-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="" width={36} height={36} />
            <span dir="ltr">Kummunity</span>
          </Link>
          <nav className="lp-links" aria-label="أقسام الصفحة">
            <a href="#how">كيف تعمل</a>
            <a href="#osi">نموذج OSI</a>
            <a href="#forms">النماذج</a>
          </nav>
          <a href="/app" className="lp-btn sm">دخول</a>
        </div>
      </header>

      <section className="lp-hero">
        <div className="lp-wrap lp-hero-in">
          <div className="lp-hero-text">
            <p className="lp-kicker">منصة تعزيز الاستدامة المالية، للمنظمات غير الربحية وأخصائيي الاستدامة والاستثمار</p>
            <h1>استدامة تنمو من جذور موثّقة</h1>
            <p className="lp-lead">
              تبني المنصة صورة الاستدامة المالية لمنظمتك من مستنداتها: من أين يأتي الدخل، وكم يغطي من التشغيل والخدمات، وما الذي يبقى لتعميق الأثر. وكل رقم فيها يعود بنقرة إلى الوثيقة والصفحة التي جاء منها.
            </p>
            <div className="lp-ctas">
              <a href={cta} className="lp-btn">ابدأ التحليل</a>
              <a href="#how" className="lp-btn ghost">كيف تعمل المنصة</a>
            </div>
          </div>
          <div className="lp-hero-art">
            <GrowthRings />
            <p className="lp-note">رسم توضيحي بأرقام افتراضية</p>
          </div>
        </div>
      </section>

      <section id="how" className="lp-sec">
        <div className="lp-wrap">
          <h2>من الوثيقة إلى القرار</h2>
          <p className="lp-sub">المنصة لا تكتفي بعرض النتيجة؛ تحفظ الطريق الذي وصلت به إليها.</p>
          <ol className="lp-path">
            {STEPS.map(([t, d], i) => (
              <li key={t}>
                <span className="lp-node" aria-hidden="true">{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="lp-trace">
        <div className="lp-wrap lp-trace-in">
          <div>
            <h2>رقم بلا مصدر لا يدخل التقرير</h2>
            <p>
              حين يسأل مجلس الإدارة أو المانح: من أين جاء هذا الرقم؟ يكون الجواب نقرة واحدة. انقر أي رقم لترى الوثيقة والصفحة، أو المعادلة التي حسبته وكل ما دخل فيها.
            </p>
            <ul className="lp-ticks">
              <li>كل مستند يعرض الأرقام المستخرجة منه وصفحاتها</li>
              <li>كل رقم محسوب يجمع قائمة المستندات التي يستند إليها</li>
              <li>التقديرات التحليلية منفصلة عن الأرقام الموثقة</li>
            </ul>
          </div>
          <figure className="lp-demo" aria-label="مثال على تتبع مصدر رقم">
            <table>
              <thead>
                <tr><th>نوع الدخل</th><th>المبلغ (ريال)</th><th>النسبة</th></tr>
              </thead>
              <tbody>
                <tr><td>المنح والتبرعات المقيدة</td><td className="n">640,000</td><td className="n">48.5%</td></tr>
                <tr className="hit"><td>الخدمات برسوم</td><td className="n">180,000</td><td className="n">13.6%</td></tr>
                <tr><td>إيجارات الأصول</td><td className="n">140,000</td><td className="n">10.6%</td></tr>
              </tbody>
            </table>
            <div className="lp-src">
              <p className="lp-src-h">مصدر الرقم 180,000</p>
              <p><b>القوائم المالية المراجعة</b> <span className="pg">ص 47</span></p>
              <p className="lp-src-n">إيضاح (12): إيرادات البرامج المدفوعة</p>
            </div>
            <figcaption>مثال توضيحي بأرقام افتراضية</figcaption>
          </figure>
        </div>
      </section>

      <section id="osi" className="lp-sec">
        <div className="lp-wrap lp-osi">
          <div className="lp-osi-art" aria-hidden="true">
            <svg viewBox="0 0 360 360">
              <circle cx="180" cy="180" r="170" className="o3" />
              <circle cx="180" cy="180" r="118" className="o2" />
              <circle cx="180" cy="180" r="66" className="o1" />
              <text x="180" y="196" textAnchor="middle" className="ok">O</text>
              <text x="180" y="92" textAnchor="middle" className="sk">S</text>
              <text x="180" y="40" textAnchor="middle" className="ik">I</text>
            </svg>
          </div>
          <div>
            <h2>نموذج OSI: تنمو المنظمة من الداخل إلى الخارج</h2>
            <p className="lp-sub">تغطي المنظمة تشغيلها أولاً بدخل تتحكم فيه، ثم خدماتها، ثم توجّه الفائض إلى تعميق أثرها. والمنصة تقيس كل حلقة بالدخل الذي يغطيها.</p>
            <dl className="lp-osi-list">
              <div><dt><span className="k o">O</span>التشغيل</dt><dd>تكاليف البقاء: الإدارة والمقر والأنظمة والحوكمة. يغطيها صافي الدخل الذاتي وحده، ونتيجتها فائضاً أو عجزاً تنتقل إلى الخدمات.</dd></div>
              <div><dt><span className="k s">S</span>الخدمات</dt><dd>التكاليف المباشرة للبرامج والمشاريع. يغطيها الدخل غير الذاتي مع نتيجة التشغيل.</dd></div>
              <div><dt><span className="k i">I</span>الأثر</dt><dd>الفائض المتبقي بعد تغطية الحلقتين يُوجّه إلى التوسع والابتكار، بعد تحقق معايير الدخول في مرحلة الأثر.</dd></div>
            </dl>
          </div>
        </div>
      </section>

      <section id="forms" className="lp-sec lp-mist">
        <div className="lp-wrap">
          <h2>من التشخيص إلى نموذج الاستدامة، في تسع مراحل</h2>
          <p className="lp-sub">شخّص واقع المنظمة، ثم اقرأ تغطية مراحل OSI وفجواتها، ثم صمّم نموذج استدامتها وجرّبه على السيناريوهات. تنتقل نتائج كل مرحلة إلى التي تليها، وفق منهجية OSI المرجعية للاستدامة المالية.</p>
          <ol className="lp-stem">
            {STAGES.flatMap(([n, t, d, ph], i) => [
              ...(ph ? [<li key={`ph-${ph}`} className="lp-phase"><span>{ph}</span></li>] : []),
              <li key={t} className={i % 2 ? "alt" : ""}>
                <Leaf flip={i % 2 === 1} />
                <div className="lp-stage">
                  <span className="lp-stage-n">{n}</span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              </li>,
            ])}
          </ol>
        </div>
      </section>

      <section className="lp-sec">
        <div className="lp-wrap lp-team">
          <div>
            <h2>كل المنظمات التي تعمل معها في مكان واحد</h2>
            <p className="lp-sub">
              أضف منظمة جديدة فتحصل على مكتبة مستندات ونماذج جاهزة. ادعُ فريقك بصلاحيات مالك ومحرر ومطّلع، واعملوا على البيانات نفسها مع سجل لكل تعديل، ثم صدّر التقرير الكامل PDF أو PowerPoint أو Excel.
            </p>
          </div>
          <ul className="lp-orgs" aria-label="مثال على قائمة المنظمات">
            <li className="on"><span className="dot" />منظمتك الأولى<small>المستندات مكتملة</small></li>
            <li><span className="dot half" />منظمة شريكة<small>قيد جمع المستندات</small></li>
            <li className="add">+ منظمة جديدة<small>مستندات ونماذج فارغة</small></li>
          </ul>
        </div>
      </section>

      <section className="lp-cta">
        <div className="lp-wrap lp-cta-in">
          <h2>ابدأ بمستنداتك، وانتهِ بتحليل يمكن الدفاع عن كل رقم فيه</h2>
          <a href="/app" className="lp-btn light">دخول</a>
        </div>
      </section>

      <footer className="lp-foot">
        <div className="lp-wrap lp-foot-in">
          <span>Kummunity · منصة تعزيز الاستدامة المالية، نماذج OSI</span>
          <LegalLinks className="lp-legal" />
          <Rights />
        </div>
      </footer>
      <ChatBubble />
    </div>
  );
}
