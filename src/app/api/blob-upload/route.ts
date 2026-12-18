import { NextResponse, type NextRequest } from "next/server";
import { handleUploadPresigned, type HandleUploadPresignedBody } from "@vercel/blob/client";
import { issueSignedToken } from "@vercel/blob";
import { db } from "@/lib/db";
import { readSession } from "@/lib/session";

/**
 * Issues a short-lived presigned URL so the browser can upload a document file straight to the
 * private Blob store. Only owners and editors of the organisation that owns the document can upload,
 * and only under that document's own path.
 */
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
const MAX = 200 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as HandleUploadPresignedBody | null;
  if (!body) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ error: "storage_off" }, { status: 503 });
  try {
    const result = await handleUploadPresigned({
      body,
      request,
      getSignedToken: async (pathname, clientPayload) => {
        const session = await readSession();
        if (!session) throw new Error("unauthorized");
        const { org, key } = JSON.parse(clientPayload || "{}") as { org?: string; key?: string };
        if (!org || !key || !/^[a-z0-9_-]{1,40}$/i.test(key)) throw new Error("invalid");
        const m = await db.membership.findUnique({ where: { organizationId_userId: { organizationId: org, userId: session.userId } } });
        if (!m || (m.role !== "OWNER" && m.role !== "EDITOR")) throw new Error("forbidden");
        const doc = await db.document.findUnique({ where: { organizationId_key: { organizationId: org, key } } });
        if (!doc) throw new Error("no_doc");
        if (!pathname.startsWith(`orgs/${org}/${key}/`) || pathname.includes("..")) throw new Error("bad_path");
        const token = await issueSignedToken({ pathname, operations: ["put"], allowedContentTypes: TYPES, maximumSizeInBytes: MAX, validUntil: Date.now() + 30 * 60 * 1000 });
        return { token, urlOptions: { allowedContentTypes: TYPES, maximumSizeInBytes: MAX, allowOverwrite: true } };
      },
    });
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || "failed" }, { status: 400 });
  }
}
