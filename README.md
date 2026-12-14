# Kummunity · منصة تحليل الاستدامة المالية OSI

منصة عربية لتحليل الاستدامة المالية للمنظمات غير الربحية وفق نموذج OSI (التشغيل، الخدمات، الأثر).
لكل منظمة مكتبة مستندات ونماذج العمل الـ19 (بطاقة المنظمة، أ-1 إلى و-3)، وكل رقم فيها يُنقر ليُظهر الوثيقة والصفحة التي جاء منها، أو المعادلة التي حسبته.

- حسابات حقيقية: تسجيل، دخول، نسيت كلمة المرور، إعادة التعيين، الملف الشخصي.
- منظمات متعددة بصلاحيات: مالك، محرر، مطّلع؛ دعوة الزملاء بالبريد؛ سجل لكل تعديل.
- البيانات الأولى: جمعية بدار لتنمية الشباب (12 مستنداً ونماذجها المعبأة) تُزرع تلقائياً عند أول نشر.

جميع الحقوق محفوظة لـ [ZimamX](https://www.zimamx.sa/).

## التقنية

Next.js 16 (App Router) · TypeScript · Tailwind 4 · Prisma 7 + PostgreSQL · جلسة JWT في كوكي httpOnly · Vercel.

| المسار | ما فيه |
|---|---|
| `/` | الصفحة التعريفية |
| `/login` `/register` `/forgot` `/reset` `/invite/[token]` | الحسابات والدعوات |
| `/app` | مساحة العمل: النماذج، المستندات، تتبع المصدر، وضع التحرير |
| `/account` | الملف الشخصي وكلمة المرور ومنظماتي |
| `/org?id=` | ملف المنظمة، الفريق، الدعوات |
| `/api/...` | واجهة البيانات لمساحة العمل، مع التحقق من الجلسة والصلاحية على الخادم |

محرك النماذج والحسابات في `src/app/app/workspace.ts`، ويقرأ بياناته عبر `public/osi/shim.js` من `/api`.

## النشر على Vercel وربط kummunity.org

1. في Vercel: **Add New → Project** واستورد `adel3alah/kummunity.org`.
2. **Storage → Create Database → Neon (Postgres)** واربطها بالمشروع؛ يضيف Vercel المتغير `DATABASE_URL`.
3. في **Settings → Environment Variables** أضف:
   - `SESSION_SECRET`: نص عشوائي من 32 حرفاً أو أكثر (مثلاً ناتج `openssl rand -base64 48`).
   - `APP_URL` = `https://kummunity.org`
   - `SEED_OWNER_EMAIL`، `SEED_OWNER_NAME`، `SEED_OWNER_PASSWORD`: حسابك الذي يصبح مالك جمعية بدار عند أول نشر. احذف كلمة المرور من المتغيرات بعد أول دخول.
   - اختياري للبريد (نسيت كلمة المرور والدعوات): `RESEND_API_KEY` و`MAIL_FROM` (مثل `Kummunity <no-reply@kummunity.org>`) بعد توثيق النطاق في Resend.
4. **Deploy**. أمر البناء `vercel-build` يطبّق الجداول (`prisma migrate deploy`) ويزرع بيانات بدار مرة واحدة ثم يبني الموقع.
5. **Settings → Domains**: أضف `kummunity.org` و`www.kummunity.org`، ثم أضف عند مسجّل النطاق السجلات التي يعرضها Vercel
   (عادةً `A` للجذر `@` إلى `76.76.21.21`، و`CNAME` لـ `www` إلى `cname.vercel-dns.com`).

## التشغيل محلياً

```bash
cp .env.example .env   # واملأ DATABASE_URL و SESSION_SECRET
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```
