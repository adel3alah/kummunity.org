import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { db } from "./db";
import { readSession } from "./session";
import type { Role } from "@/generated/prisma/client";

export const ROLE_AR: Record<Role, string> = { OWNER: "مالك", EDITOR: "محرر", VIEWER: "مطّلع" };

/** Signed-in user (or redirect to /login). */
export const getUser = cache(async () => {
  const session = await readSession();
  if (!session) redirect("/login");
  const user = await db.user.findUnique({
    where: { id: session.userId },
    include: { memberships: { include: { organization: true }, orderBy: { createdAt: "asc" } } },
  });
  if (!user) redirect("/login");
  return { user, session };
});

/** Current organisation and role. Users with no organisation are sent to /welcome. */
export const getContext = cache(async () => {
  const { user, session } = await getUser();
  const membership = user.memberships.find((m) => m.organizationId === session.orgId) ?? user.memberships[0];
  if (!membership) redirect("/welcome");
  return { user, org: membership.organization, role: membership.role };
});

export const canEdit = (role: Role) => role === "OWNER" || role === "EDITOR";

export async function requireEditor() {
  const ctx = await getContext();
  if (!canEdit(ctx.role)) throw new Error("Read-only access");
  return ctx;
}

export async function requireOwner() {
  const ctx = await getContext();
  if (ctx.role !== "OWNER") throw new Error("Owners only");
  return ctx;
}
