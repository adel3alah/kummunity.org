import { NextResponse } from "next/server";
import { readSession } from "@/lib/session";
import { db } from "@/lib/db";
import { WORKSPACE_HTML } from "./workspace";

export const dynamic = "force-dynamic";

/** The OSI workspace: a client page whose data is loaded from /api after a server-side session check. */
export async function GET(req: Request) {
  const s = await readSession();
  if (!s) return NextResponse.redirect(new URL("/login?next=/app", req.url));
  const n = await db.membership.count({ where: { userId: s.userId } });
  if (!n) return NextResponse.redirect(new URL("/welcome", req.url));
  // ?org=<id> (from "my organisations") opens that organisation if you are a member of it.
  const want = new URL(req.url).searchParams.get("org");
  const ok = want ? await db.membership.findUnique({ where: { organizationId_userId: { organizationId: want, userId: s.userId } } }) : null;
  const html = ok
    ? WORKSPACE_HTML.replace("<script src=\"/osi/shim.js\"></script>", `<script>try{localStorage.setItem('osi.org',${JSON.stringify(want)})}catch(e){}</script><script src="/osi/shim.js"></script>`)
    : WORKSPACE_HTML;
  return new NextResponse(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
