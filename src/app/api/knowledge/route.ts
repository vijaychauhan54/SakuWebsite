import { NextRequest, NextResponse } from "next/server";
import { extractText } from "unpdf";
import {
  addKnowledgeDoc,
  deleteKnowledgeDoc,
  loadKnowledgeDocs,
} from "@/lib/rag";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB

function isAuthorized(req: NextRequest): boolean {
  const requiredKey = process.env.ADMIN_UPLOAD_KEY;
  if (!requiredKey) return true; // Open in local/dev if no admin key is set
  const provided = req.headers.get("x-admin-key") || "";
  return provided === requiredKey;
}

export async function GET() {
  const docs = loadKnowledgeDocs().map((d) => ({
    id: d.id,
    title: d.title,
    sourceType: d.sourceType,
    chunkCount: d.chunks.length,
    charCount: d.content.length,
    createdAt: d.createdAt,
  }));
  return NextResponse.json({ docs });
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const contentType = req.headers.get("content-type") || "";

  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");

      if (!(file instanceof File)) {
        return NextResponse.json({ error: "Please attach a PDF or text file." }, { status: 400 });
      }
      if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json({ error: "File exceeds 5MB limit." }, { status: 400 });
      }

      const fileName = file.name.replace(/[^\w.\-\s]/g, "_");
      const lower = fileName.toLowerCase();

      if (lower.endsWith(".pdf")) {
        const buffer = new Uint8Array(await file.arrayBuffer());
        const { text } = await extractText(buffer, { mergePages: true });
        const cleaned = (Array.isArray(text) ? text.join("\n\n") : text || "").trim();
        if (!cleaned) {
          return NextResponse.json(
            { error: "Could not extract readable text from this PDF." },
            { status: 400 }
          );
        }
        const doc = addKnowledgeDoc(fileName, cleaned, "pdf");
        return NextResponse.json({ ok: true, doc });
      }

      if (lower.endsWith(".txt") || lower.endsWith(".md")) {
        const text = (await file.text()).trim();
        if (!text) {
          return NextResponse.json({ error: "The text file is empty." }, { status: 400 });
        }
        const doc = addKnowledgeDoc(fileName, text, "text");
        return NextResponse.json({ ok: true, doc });
      }

      return NextResponse.json(
        { error: "Only .pdf, .txt, and .md files are supported." },
        { status: 400 }
      );
    }

    const body = await req.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";

    if (!title || content.length < 10) {
      return NextResponse.json(
        { error: "Please provide a title and at least 10 characters of content." },
        { status: 400 }
      );
    }

    const doc = addKnowledgeDoc(title, content, "text");
    return NextResponse.json({ ok: true, doc });
  } catch {
    return NextResponse.json(
      { error: "Failed to process uploaded knowledge." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "Document id is required." }, { status: 400 });
  }
  const deleted = deleteKnowledgeDoc(id);
  if (!deleted) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
