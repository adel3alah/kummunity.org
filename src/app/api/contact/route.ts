import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { emailHtml, sendMail } from "@/lib/mail";

const Body = z.object({
  name: z.string().trim().min(2, "اكتب اسمك").max(120),
  email: z.string().trim().email("اكتب بريداً إلكترونياً صحيحاً").max(200),
  org: z.string().trim().max(200).default(""),
  phone: z.string().trim().max(40).default(""),
  message: z.string().trim().min(5, "اكتب رسالتك").max(4000),
  source: z.string().trim().max(40).default(""),
  website: z.string().max(0).optional(), // honeypot: real visitors never fill it
});

const TEAM = () => process.env.CONTACT_TO || "hello@kummunity.org";

export async function POST(req: NextRequest) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }
  const parsed = Body.safeParse(raw);
  if (!parsed.success) {
    // A filled honeypot looks like success to the bot and stores nothing.
    if ((raw as { website?: string })?.website) return NextResponse.json({ ok: true });
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "تحقق من الحقول" }, { status: 400 });
  }
  const m = parsed.data;
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const ipHash = createHash("sha256").update(ip + (process.env.SESSION_SECRET || "")).digest("hex").slice(0, 32);

  const since = new Date(Date.now() - 60 * 60 * 1000);
  const recent = await db.contactMessage.count({ where: { ipHash, createdAt: { gte: since } } });
  if (recent >= 5) return NextResponse.json({ error: "أرسلت عدة رسائل خلال ساعة. حاول لاحقاً أو راسلنا على hello@kummunity.org" }, { status: 429 });

  await db.contactMessage.create({ data: { name: m.name, email: m.email, org: m.org, phone: m.phone, message: m.message, source: m.source, ipHash } });

  const lines = [
    `الاسم: ${m.name}`,
    `البريد: ${m.email}`,
    ...(m.org ? [`المنظمة: ${m.org}`] : []),
    ...(m.phone ? [`الجوال: ${m.phone}`] : []),
    `المصدر: ${m.source === "chat" ? "نافذة المحادثة" : "صفحة تواصل معنا"}`,
  ];
  const sentTeam = await sendMail(
    TEAM(),
    `رسالة جديدة من ${m.name}${m.org ? ` (${m.org})` : ""}`,
    `${lines.join("\n")}\n\n${m.message}`,
    emailHtml({ heading: "رسالة جديدة من الموقع", paragraphs: [...lines, "الرسالة:", m.message], note: "للرد، استخدم «رد» في بريدك فتصل رسالتك إلى المرسل مباشرة." }),
    { replyTo: m.email },
  );
  await sendMail(
    m.email,
    "وصلتنا رسالتك · منصة تحليل الاستدامة المالية",
    `مرحباً ${m.name}،\n\nشكراً لتواصلك معنا. وصلتنا رسالتك وسنرد عليك على هذا البريد في أقرب وقت.\n\nفريق kummunity.org`,
    emailHtml({ heading: "وصلتنا رسالتك", paragraphs: [`مرحباً ${m.name}،`, "شكراً لتواصلك معنا. وصلتنا رسالتك وسنرد عليك على هذا البريد في أقرب وقت."], note: "إذا لم تكن أنت من أرسل هذه الرسالة فيمكنك تجاهلها." }),
  );
  if (!sentTeam) console.error("contact message stored but team email not sent");
  return NextResponse.json({ ok: true });
}
