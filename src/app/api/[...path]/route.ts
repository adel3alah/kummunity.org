/**
 * JSON API used by the OSI workspace (/app). Every route checks the session and, for
 * organisation data, the caller's membership and role on the server.
 *
 *   GET  /api/me
 *   POST /api/profiles                 { ids: string[] }  → names of people who share an organisation with you
 *   GET  /api/orgs                     → your organisations, with members { userId: role }
 *   GET  /api/orgs/:id/docs            PUT /api/orgs/:id/docs/:key     (owner, editor)
 *   GET  /api/orgs/:id/forms           PUT /api/orgs/:id/forms/:code   (owner, editor)
 *   GET  /api/orgs/:id/log             POST /api/orgs/:id/log          (owner, editor)
 */
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { readSession } from "@/lib/session";
import type { Prisma } from "@/generated/prisma/client";

type Ctx = { params: Promise<{ path: string[] }> };
const json = (data: unknown, status = 200) => NextResponse.json(data, { status });
const err = (status: number, error: string) => json({ error }, status);
const FORM_CODE = /^(card|[a-h][1-9])$/;
const DOC_KEY = /^[a-z0-9_-]{1,40}$/i;
const MAX_FORM_BYTES = 400_000;

async function membership(userId: string, orgId: string) {
  return db.membership.findUnique({ where: { organizationId_userId: { organizationId: orgId, userId } } });
}

const docSchema = z.object({
  t: z.string().trim().min(1).max(300),
  cat: z.string().trim().max(160).optional().nullable(),
  type: z.string().trim().regex(/^[a-z]{2,20}$/).optional().nullable(),
  years: z.string().trim().regex(/^(\d{4})?(,\d{4})*$/).max(120).optional().nullable(),
  pages: z.number().int().min(0).max(100000).optional().nullable(),
  yp: z.string().trim().regex(/^(\d{4}\s*:\s*\d+\s*[-–]\s*\d+)?(\s*[,،]\s*\d{4}\s*:\s*\d+\s*[-–]\s*\d+)*$/).max(300).optional().nullable(),
  url: z.string().trim().max(2000).optional().nullable(),
  o: z.number().int().optional().nullable(),
});

const logSchema = z.object({
  what: z.string().max(200),
  label: z.string().max(500).optional(),
  from: z.string().max(300).nullable().optional(),
  to: z.string().max(300).nullable().optional(),
});

async function handle(req: NextRequest, ctx: Ctx) {
  const session = await readSession();
  if (!session) return err(401, "unauthorized");
  const userId = session.userId;
  const [a, orgId, coll, key] = (await ctx.params).path;
  const method = req.method;

  if (a === "me" && method === "GET") {
    const u = await db.user.findUnique({ where: { id: userId } });
    if (!u) return err(401, "unauthorized");
    return json({ id: u.id, name: u.name, email: u.email, avatarUrl: u.avatar || "", isOwner: false, currentOrg: session.orgId });
  }

  if (a === "profiles" && method === "POST") {
    const body = await req.json().catch(() => ({}));
    const ids = Array.isArray(body.ids) ? body.ids.filter((x: unknown) => typeof x === "string").slice(0, 200) : [];
    const myOrgs = (await db.membership.findMany({ where: { userId }, select: { organizationId: true } })).map((m) => m.organizationId);
    const users = await db.user.findMany({
      where: { id: { in: ids }, OR: [{ memberships: { some: { organizationId: { in: myOrgs } } } }, { changes: { some: { organizationId: { in: myOrgs } } } }] },
      select: { id: true, name: true, avatar: true },
    });
    return json(Object.fromEntries(users.map((u) => [u.id, { name: u.name, avatarUrl: u.avatar || "" }])));
  }

  if (a !== "orgs") return err(404, "not_found");

  if (!orgId && method === "GET") {
    const ms = await db.membership.findMany({ where: { userId }, include: { organization: { include: { members: true } } }, orderBy: { createdAt: "asc" } });
    return json(
      ms.map((m, i) => {
        const o = m.organization;
        return {
          id: o.id,
          name: o.name,
          short: o.short || o.name,
          city: o.city || "",
          logo: o.logo || "",
          o: i + 1,
          members: Object.fromEntries(o.members.map((x) => [x.userId, x.role.toLowerCase()])),
        };
      }),
    );
  }

  const m = orgId ? await membership(userId, orgId) : null;
  if (!m) return err(404, "not_found");
  const editor = m.role === "OWNER" || m.role === "EDITOR";
  if (method !== "GET" && !editor) return err(403, "read_only");

  if (coll === "docs") {
    if (method === "GET" && !key) {
      const docs = await db.document.findMany({ where: { organizationId: orgId }, orderBy: { sort: "asc" } });
      return json(Object.fromEntries(docs.map((d) => [d.key, { t: d.title, cat: d.category, type: d.type, years: d.years || "", pages: d.pages, yp: d.yearPages || "", url: d.url || "", kind: "pdf", o: d.sort }])));
    }
    if (method === "PUT" && key && DOC_KEY.test(key)) {
      const p = docSchema.safeParse(await req.json().catch(() => null));
      if (!p.success) return err(400, "invalid");
      const url = p.data.url && /^https:\/\/\S+$/.test(p.data.url) ? p.data.url : null;
      if (!url) return err(400, "url_required");
      const data = { title: p.data.t, category: p.data.cat ?? null, type: p.data.type ?? null, years: p.data.years || null, pages: p.data.pages ?? null, yearPages: p.data.yp || null, url, sort: p.data.o ?? 0 };
      await db.document.upsert({ where: { organizationId_key: { organizationId: orgId, key } }, update: data, create: { ...data, organizationId: orgId, key } });
      return json({ ok: true });
    }
  }

  if (coll === "forms") {
    if (method === "GET" && !key) {
      const forms = await db.formData.findMany({ where: { organizationId: orgId } });
      return json(Object.fromEntries(forms.map((f) => [f.code, f.data])));
    }
    if (method === "PUT" && key && FORM_CODE.test(key)) {
      const text = await req.text();
      if (text.length > MAX_FORM_BYTES) return err(413, "too_large");
      let data: unknown;
      try {
        data = JSON.parse(text);
      } catch {
        return err(400, "invalid");
      }
      if (!data || typeof data !== "object" || Array.isArray(data)) return err(400, "invalid");
      const value = data as Prisma.InputJsonValue;
      await db.formData.upsert({
        where: { organizationId_code: { organizationId: orgId, code: key } },
        update: { data: value, updatedById: userId },
        create: { organizationId: orgId, code: key, data: value, updatedById: userId },
      });
      return json({ ok: true });
    }
  }

  if (coll === "log") {
    if (method === "GET") {
      const rows = await db.changeLog.findMany({ where: { organizationId: orgId }, orderBy: { at: "desc" }, take: 80 });
      return json(rows.map((r) => ({ by: r.userId, at: r.at.toISOString(), what: r.what, label: r.label, from: r.fromValue, to: r.toValue })));
    }
    if (method === "POST") {
      const p = logSchema.safeParse(await req.json().catch(() => null));
      if (!p.success) return err(400, "invalid");
      await db.changeLog.create({
        data: { organizationId: orgId, userId, what: p.data.what, label: p.data.label ?? "", fromValue: p.data.from ?? null, toValue: p.data.to ?? null },
      });
      return json({ ok: true });
    }
  }

  return err(404, "not_found");
}

export { handle as GET, handle as POST, handle as PUT };
