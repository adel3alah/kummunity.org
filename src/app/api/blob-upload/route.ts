import { NextResponse, type NextRequest } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { db } from "@/lib/db";
import { readSession } from "@/lib/session";

/** Issues a short-lived token so the browser can upload a document file straight to private Blob storage. */
const TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/msword",
  "application/vnd.ms-excel",
];

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as HandleUploadBody | null;
  if (!body) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.VERCEL_OIDC_TOKEN) return NextResponse.json({ error: "storage_off" }, { status: 503 });
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const session = await readSession();
        if (!session) throw new Error("unauthorized");
        const { org, key } = JSON.parse(clientPayload || "{}") as { org?: string; key?: string };
        if (!org || !key || !/^[a-z0-9_-]{1,40}$/i.test(key)) throw new Error("invalid");
        const m = await db.membership.findUnique({ where: { organizationId_userId: { organizationId: org, userId: session.userId } } });
        if (!m || (m.role !== "OWNER" && m.role !== "EDITOR")) throw new Error("forbidden");
        const doc = await db.document.findUnique({ where: { organizationId_key: { organizationId: org, key } } });
        if (!doc) throw new Error("no_doc");
        if (!pathname.startsWith(`orgs/${org}/${key}/`)) throw new Error("bad_path");
        return { allowedContentTypes: TYPES, maximumSizeInBytes: 200 * 1024 * 1024, addRandomSuffix: true, tokenPayload: JSON.stringify({ org, key }) };
      },
    });
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || "failed" }, { status: 400 });
  }
}
