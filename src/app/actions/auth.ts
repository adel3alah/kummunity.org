"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { createSession, destroySession, readSession } from "@/lib/session";
import { appUrl, emailHtml, sendMail } from "@/lib/mail";
import { hashToken, newToken, safeNext } from "@/lib/tokens";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const q = (o: Record<string, string>) => new URLSearchParams(o).toString();

/** Accepts an invitation by token for this user. Returns the organisation id, or null. */
async function acceptInvite(token: string, userId: string) {
  if (!token) return null;
  const inv = await db.invitation.findUnique({ where: { token } });
  if (!inv || inv.acceptedAt) return null;
  await db.membership.upsert({
    where: { organizationId_userId: { organizationId: inv.organizationId, userId } },
    update: {},
    create: { organizationId: inv.organizationId, userId, role: inv.role },
  });
  await db.invitation.update({ where: { id: inv.id }, data: { acceptedAt: new Date() } });
  await db.changeLog.create({
    data: { organizationId: inv.organizationId, userId, what: "انضمام عضو بدعوة", label: inv.email },
  });
  return inv.organizationId;
}

async function startSession(userId: string, preferOrg?: string | null) {
  const m = preferOrg
    ? { organizationId: preferOrg }
    : await db.membership.findFirst({ where: { userId }, orderBy: { createdAt: "asc" } });
  await createSession({ userId, orgId: m?.organizationId ?? "" });
}

export async function login(formData: FormData) {
  const email = str(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));
  const invite = str(formData, "invite");
  const user = email ? await db.user.findUnique({ where: { email } }) : null;
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    redirect(`/login?${q({ error: "invalid", next, ...(invite ? { invite } : {}) })}`);
  }
  const joined = await acceptInvite(invite, user.id);
  await startSession(user.id, joined);
  redirect(joined ? `/app?org=${joined}` : next);
}

const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email(),
  password: z.string().min(8).max(200),
  orgName: z.string().trim().max(200).optional(),
  invite: z.string().optional(),
});

export async function register(formData: FormData) {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  const invite = str(formData, "invite");
  const back = (error: string) => redirect(`/register?${q({ error, ...(invite ? { invite } : {}) })}`);
  if (!parsed.success) back("invalid");
  const { name, password, orgName } = parsed.data!;
  const email = parsed.data!.email.toLowerCase().trim();
  if (await db.user.findUnique({ where: { email } })) back("taken");
  const user = await db.user.create({ data: { email, name, passwordHash: await bcrypt.hash(password, 10) } });
  let orgId = await acceptInvite(invite, user.id);
  if (!orgId && orgName && orgName.length >= 2) {
    const org = await db.organization.create({
      data: { name: orgName, short: orgName, members: { create: { userId: user.id, role: "OWNER" } } },
    });
    orgId = org.id;
  }
  await startSession(user.id, orgId);
  redirect(orgId ? `/app?org=${orgId}` : "/welcome");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

export async function forgotPassword(formData: FormData) {
  const email = str(formData, "email").toLowerCase();
  const user = email ? await db.user.findUnique({ where: { email } }) : null;
  let sent = true;
  if (user) {
    const token = newToken();
    await db.passwordReset.create({
      data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
    });
    const link = `${appUrl()}/reset?token=${token}`;
    sent = await sendMail(
      email,
      "إعادة تعيين كلمة المرور · منصة تعزيز الاستدامة المالية",
      `مرحباً ${user.name}،\n\nطلبت إعادة تعيين كلمة المرور. افتح الرابط التالي خلال ساعة:\n${link}\n\nإن لم تطلب ذلك فتجاهل هذه الرسالة.`,
      emailHtml({
        heading: "إعادة تعيين كلمة المرور",
        paragraphs: [`مرحباً ${user.name}،`, "وصلنا طلب لإعادة تعيين كلمة المرور لحسابك. الرابط صالح لمدة ساعة واحدة."],
        button: { label: "تعيين كلمة مرور جديدة", url: link },
        note: "إن لم تطلب ذلك فتجاهل هذه الرسالة، وستبقى كلمة المرور الحالية كما هي.",
      }),
    );
  }
  // Same answer whether or not the address exists.
  redirect(`/forgot?${q({ sent: "1", email, ...(sent ? {} : { nomail: "1" }) })}`);
}

export async function resetPassword(formData: FormData) {
  const token = str(formData, "token");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 8) redirect(`/reset?${q({ token, error: "short" })}`);
  if (password !== confirm) redirect(`/reset?${q({ token, error: "mismatch" })}`);
  const row = await db.passwordReset.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!row || row.usedAt || row.expiresAt < new Date()) redirect("/reset?error=expired");
  await db.$transaction([
    db.user.update({ where: { id: row.userId }, data: { passwordHash: await bcrypt.hash(password, 10) } }),
    db.passwordReset.updateMany({ where: { userId: row.userId, usedAt: null }, data: { usedAt: new Date() } }),
  ]);
  await startSession(row.userId);
  redirect("/app");
}

export async function updateProfile(formData: FormData) {
  const s = await readSession();
  if (!s) redirect("/login");
  const name = str(formData, "name");
  if (name.length < 2 || name.length > 120) redirect("/account?error=name");
  await db.user.update({
    where: { id: s.userId },
    data: { name, title: str(formData, "title").slice(0, 120) || null, phone: str(formData, "phone").slice(0, 40) || null },
  });
  revalidatePath("/", "layout");
  redirect("/account?ok=profile");
}

export async function changePassword(formData: FormData) {
  const s = await readSession();
  if (!s) redirect("/login");
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  if (next.length < 8 || next.length > 200) redirect("/account?error=short");
  if (next !== String(formData.get("confirm") ?? "")) redirect("/account?error=mismatch");
  const user = await db.user.findUnique({ where: { id: s.userId } });
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) redirect("/account?error=wrong");
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next, 10) } });
  redirect("/account?ok=password");
}

/** Joins with an invitation link while already signed in. */
export async function acceptInviteAction(formData: FormData) {
  const s = await readSession();
  const token = str(formData, "token");
  if (!s) redirect(`/login?${q({ invite: token })}`);
  const orgId = await acceptInvite(token, s.userId);
  if (!orgId) redirect(`/invite/${encodeURIComponent(token)}?error=used`);
  await createSession({ userId: s.userId, orgId });
  redirect(`/app?org=${orgId}`);
}

const AVATAR_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

/** Sets (or clears, when empty) the signed-in user's profile photo. */
export async function setAvatar(formData: FormData) {
  const s = await readSession();
  if (!s) redirect("/login");
  const avatar = str(formData, "avatar");
  if (avatar && (avatar.length > 200_000 || !AVATAR_RE.test(avatar))) redirect("/account?error=avatar");
  await db.user.update({ where: { id: s.userId }, data: { avatar: avatar || null } });
  revalidatePath("/", "layout");
  redirect(`/account?ok=${avatar ? "avatar" : "avatarRemoved"}`);
}
