"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { createSession, readSession } from "@/lib/session";
import { appUrl, emailHtml, sendMail } from "@/lib/mail";
import { newToken } from "@/lib/tokens";
import { ROLE_AR } from "@/lib/auth";
import type { Role } from "@/generated/prisma/client";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const ROLES: Role[] = ["OWNER", "EDITOR", "VIEWER"];

async function me() {
  const s = await readSession();
  if (!s) redirect("/login");
  return s;
}

/** Throws unless the signed-in user owns the organisation. */
async function ownerOf(orgId: string) {
  const s = await me();
  const m = await db.membership.findUnique({ where: { organizationId_userId: { organizationId: orgId, userId: s.userId } } });
  if (!m || m.role !== "OWNER") throw new Error("Owners only");
  return s;
}

export async function createOrg(formData: FormData) {
  const s = await me();
  const name = str(formData, "name");
  if (name.length < 2 || name.length > 200) redirect("/orgs/new?error=name");
  const org = await db.organization.create({
    data: {
      name,
      short: str(formData, "short").slice(0, 80) || name,
      city: str(formData, "city").slice(0, 120) || null,
      members: { create: { userId: s.userId, role: "OWNER" } },
      changes: { create: { userId: s.userId, what: "إنشاء المنظمة", label: name } },
    },
  });
  await createSession({ userId: s.userId, orgId: org.id });
  redirect(`/app?org=${org.id}`);
}

export async function switchOrg(formData: FormData) {
  const s = await me();
  const orgId = str(formData, "orgId");
  const m = await db.membership.findUnique({ where: { organizationId_userId: { organizationId: orgId, userId: s.userId } } });
  if (m) await createSession({ userId: s.userId, orgId });
  redirect(str(formData, "to") === "org" ? `/org?id=${orgId}` : `/app?org=${encodeURIComponent(orgId)}`);
}

const orgSchema = z.object({
  name: z.string().trim().min(2).max(200),
  short: z.string().trim().max(80),
  city: z.string().trim().max(120),
  field: z.string().trim().max(200),
  license: z.string().trim().max(60),
  founded: z.string().trim().max(40),
  fiscalYear: z.string().trim().max(80),
  planPeriod: z.string().trim().max(80),
  website: z.string().trim().max(200),
});

export async function updateOrg(formData: FormData) {
  const orgId = str(formData, "orgId");
  const s = await ownerOf(orgId);
  const p = orgSchema.safeParse(Object.fromEntries(formData));
  if (!p.success) redirect(`/org?id=${orgId}&error=invalid`);
  const d = Object.fromEntries(Object.entries(p.data).map(([k, v]) => [k, v || null])) as Record<string, string | null>;
  if (d.website && !/^https?:\/\//.test(d.website)) d.website = `https://${d.website}`;
  await db.organization.update({ where: { id: orgId }, data: { ...d, name: p.data.name } });
  await db.changeLog.create({ data: { organizationId: orgId, userId: s.userId, what: "تعديل ملف المنظمة", label: p.data.name } });
  redirect(`/org?id=${orgId}&ok=saved`);
}

export async function inviteMember(formData: FormData) {
  const orgId = str(formData, "orgId");
  const s = await ownerOf(orgId);
  const email = str(formData, "email").toLowerCase();
  const role = (ROLES.includes(str(formData, "role") as Role) ? str(formData, "role") : "EDITOR") as Role;
  if (!z.email().safeParse(email).success) redirect(`/org?id=${orgId}&error=email`);
  const org = await db.organization.findUniqueOrThrow({ where: { id: orgId } });
  const inviter = await db.user.findUniqueOrThrow({ where: { id: s.userId } });
  const existing = await db.user.findUnique({ where: { email }, include: { memberships: { where: { organizationId: orgId } } } });
  if (existing?.memberships.length) redirect(`/org?id=${orgId}&error=member`);

  await db.invitation.deleteMany({ where: { organizationId: orgId, email, acceptedAt: null } });
  const token = newToken();
  await db.invitation.create({ data: { organizationId: orgId, email, role, token, invitedById: s.userId } });
  await db.changeLog.create({
    data: { organizationId: orgId, userId: s.userId, what: "دعوة عضو", label: `${email} · ${ROLE_AR[role]}` },
  });
  const sent = await sendInviteMail(email, token, org.name, inviter.name, role);
  revalidatePath("/org");
  redirect(`/org?id=${orgId}&ok=${sent ? "invited" : "invitedNoMail"}`);
}

async function sendInviteMail(email: string, token: string, orgName: string, inviterName: string, role: Role) {
  const link = `${appUrl()}/invite/${token}`;
  const lines = [
    `مرحباً،`,
    `دعاك ${inviterName} للانضمام إلى فريق «${orgName}» على منصة تحليل الاستدامة المالية، بصلاحية «${ROLE_AR[role]}».`,
    `بعد قبول الدعوة ستتمكن من الاطلاع على تحليل المنظمة ومستنداتها وتقاريرها. إن لم يكن لديك حساب على المنصة فستُنشئه في الخطوة نفسها.`,
  ];
  return sendMail(
    email,
    `دعوة للانضمام إلى «${orgName}» على منصة تحليل الاستدامة المالية`,
    `${lines.join("\n\n")}\n\nافتح الرابط لقبول الدعوة:\n${link}`,
    emailHtml({ heading: `دعوة للانضمام إلى «${orgName}»`, paragraphs: lines, button: { label: "قبول الدعوة", url: link }, note: "إذا وصلتك هذه الرسالة بالخطأ فيمكنك تجاهلها، ولن يُضاف بريدك إلى أي منظمة." }),
  );
}

export async function resendInvite(formData: FormData) {
  const orgId = str(formData, "orgId");
  const s = await ownerOf(orgId);
  const inv = await db.invitation.findFirst({ where: { id: str(formData, "id"), organizationId: orgId, acceptedAt: null }, include: { organization: true } });
  if (!inv) redirect(`/org?id=${orgId}`);
  const inviter = await db.user.findUniqueOrThrow({ where: { id: s.userId } });
  const sent = await sendInviteMail(inv.email, inv.token, inv.organization.name, inviter.name, inv.role);
  redirect(`/org?id=${orgId}&ok=${sent ? "resent" : "invitedNoMail"}`);
}

export async function cancelInvite(formData: FormData) {
  const orgId = str(formData, "orgId");
  await ownerOf(orgId);
  await db.invitation.deleteMany({ where: { id: str(formData, "id"), organizationId: orgId, acceptedAt: null } });
  redirect(`/org?id=${orgId}`);
}

export async function setRole(formData: FormData) {
  const orgId = str(formData, "orgId");
  const s = await ownerOf(orgId);
  const userId = str(formData, "userId");
  const role = str(formData, "role") as Role;
  if (!ROLES.includes(role)) redirect(`/org?id=${orgId}`);
  const owners = await db.membership.count({ where: { organizationId: orgId, role: "OWNER" } });
  const target = await db.membership.findUnique({ where: { organizationId_userId: { organizationId: orgId, userId } }, include: { user: true } });
  if (!target) redirect(`/org?id=${orgId}`);
  if (target.role === "OWNER" && role !== "OWNER" && owners < 2) redirect(`/org?id=${orgId}&error=lastOwner`);
  await db.membership.update({ where: { id: target.id }, data: { role } });
  await db.changeLog.create({
    data: { organizationId: orgId, userId: s.userId, what: "تغيير صلاحية عضو", label: `${target.user.name} · ${ROLE_AR[role]}` },
  });
  redirect(`/org?id=${orgId}&ok=saved`);
}

export async function removeMember(formData: FormData) {
  const orgId = str(formData, "orgId");
  const s = await me();
  const userId = str(formData, "userId");
  const self = userId === s.userId;
  if (!self) await ownerOf(orgId);
  const target = await db.membership.findUnique({ where: { organizationId_userId: { organizationId: orgId, userId } }, include: { user: true } });
  if (!target) redirect(`/org?id=${orgId}`);
  if (target.role === "OWNER" && (await db.membership.count({ where: { organizationId: orgId, role: "OWNER" } })) < 2) {
    redirect(`/org?id=${orgId}&error=lastOwner`);
  }
  await db.membership.delete({ where: { id: target.id } });
  await db.changeLog.create({
    data: { organizationId: orgId, userId: s.userId, what: self ? "مغادرة عضو" : "إزالة عضو", label: target.user.name },
  });
  redirect(self ? "/app" : `/org?id=${orgId}&ok=saved`);
}

/** Owner-only, permanent: removes the organisation with its documents, forms, team, invitations and log. */
export async function deleteOrg(formData: FormData) {
  const orgId = str(formData, "orgId");
  const s = await ownerOf(orgId);
  const org = await db.organization.findUnique({ where: { id: orgId } });
  if (!org) redirect("/account");
  if (str(formData, "confirm") !== org.name.trim()) redirect(`/org?id=${orgId}&error=confirm#delete`);
  await db.organization.delete({ where: { id: orgId } });
  const next = await db.membership.findFirst({ where: { userId: s.userId }, orderBy: { createdAt: "asc" } });
  await createSession({ userId: s.userId, orgId: next?.organizationId ?? "" });
  redirect(next ? "/account?ok=deleted" : "/welcome");
}

const LOGO_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

/** Owner-only: sets (or clears, when empty) the organisation logo. */
export async function setLogo(formData: FormData) {
  const orgId = str(formData, "orgId");
  const s = await ownerOf(orgId);
  const logo = str(formData, "logo");
  if (logo && (logo.length > 400_000 || !LOGO_RE.test(logo))) redirect(`/org?id=${orgId}&error=logoErr`);
  await db.organization.update({ where: { id: orgId }, data: { logo: logo || null } });
  await db.changeLog.create({ data: { organizationId: orgId, userId: s.userId, what: logo ? "تحديث شعار المنظمة" : "إزالة شعار المنظمة" } });
  redirect(`/org?id=${orgId}&ok=${logo ? "logo" : "saved"}`);
}
