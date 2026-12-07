"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  Upload,
  Trash2,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Sparkles,
  Loader2,
} from "lucide-react";
import { CLINIC_INFO } from "@/data/clinic";

interface DocSummary {
  id: string;
  title: string;
  sourceType: "pdf" | "text";
  chunkCount: number;
  charCount: number;
  createdAt: string;
}

export default function KnowledgeStudioPage() {
  const [docs, setDocs] = useState<DocSummary[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function refreshDocs() {
    try {
      const res = await fetch("/api/knowledge");
      const data = await res.json();
      if (Array.isArray(data.docs)) {
        setDocs(data.docs);
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/knowledge")
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data.docs)) {
          setDocs(data.docs);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function uploadFile(file: File) {
    setError("");
    setMessage("");
    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/knowledge", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
      } else {
        setMessage(`Indexed "${data.doc.title}" (${data.doc.chunks.length} chunks) for AI RAG!`);
        await refreshDocs();
      }
    } catch {
      setError("Network error while uploading file.");
    } finally {
      setUploading(false);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadFile(file);
    e.target.value = "";
  }

  async function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    if (uploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await uploadFile(file);
    }
  }

  async function handleTextSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setUploading(true);

    try {
      const res = await fetch("/api/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save note.");
      } else {
        setTitle("");
        setContent("");
        setMessage(`Saved "${data.doc.title}" into AI Knowledge Base!`);
        await refreshDocs();
      }
    } catch {
      setError("Network error while saving.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await fetch(`/api/knowledge?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      await refreshDocs();
    } catch {
      // ignore
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50/60 via-[#F8FAFC] to-slate-100/60 py-6 px-3.5 sm:py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-4 py-2 text-xs font-semibold text-indigo-600 shadow-xs transition-all hover:border-indigo-200 hover:bg-indigo-50/70 hover:text-indigo-700 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>Back to {CLINIC_INFO.clinicName}</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            AI RAG Studio
          </span>
        </div>

        <div className="mt-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:mt-6 sm:rounded-3xl sm:p-8">
          {/* Header */}
          <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 text-white shadow-md shadow-indigo-500/20">
              <BookOpen className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Dr. Sakshi&apos;s AI Knowledge Base (RAG)
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Upload PDFs (exercise guides, clinic policies, fee sheets) or paste text. The AI
                Assistant will answer patient questions directly from this content.
              </p>
            </div>
          </div>

          {/* Alerts */}
          {message && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-xs text-emerald-800 animate-fade-up sm:items-center sm:text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 sm:mt-0" />
              <span className="min-w-0 break-words">{message}</span>
            </div>
          )}

          {error && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-xs text-red-700 animate-fade-up sm:items-center sm:text-sm">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 sm:mt-0" />
              <span className="min-w-0 break-words">{error}</span>
            </div>
          )}

          {/* Upload & Paste Grid */}
          <div className="mt-6 grid gap-6 sm:mt-8 md:grid-cols-2 md:gap-8">
            {/* Upload PDF / Text File */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all sm:p-8 ${
                isDragging
                  ? "border-indigo-500 bg-indigo-50/80 scale-[1.01]"
                  : "border-indigo-200 bg-gradient-to-b from-indigo-50/50 to-slate-50/40 hover:border-indigo-300"
              }`}
            >
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-indigo-100/80 text-indigo-600 shadow-xs">
                {uploading ? (
                  <Loader2 className="h-7 w-7 animate-spin" />
                ) : (
                  <Upload className="h-7 w-7" />
                )}
              </div>
              <h2 className="mt-3.5 text-base font-bold text-slate-900">
                Upload PDF or Text File
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Drag &amp; drop or browse from your device
              </p>
              <div className="mt-2.5 flex flex-wrap justify-center gap-1.5">
                {[".PDF", ".TXT", ".MD", "Max 5MB"].map((badge) => (
                  <span
                    key={badge}
                    className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 border border-slate-200/80"
                  >
                    {badge}
                  </span>
                ))}
              </div>
              <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-500/25 transition-all hover:from-indigo-700 hover:to-violet-700 active:scale-95">
                <span>{uploading ? "Processing..." : "Choose File"}</span>
                <input
                  type="file"
                  accept=".pdf,.txt,.md"
                  disabled={uploading}
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Paste Text */}
            <form
              onSubmit={handleTextSubmit}
              className="flex flex-col justify-between space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 sm:p-6"
            >
              <div className="space-y-3">
                <h2 className="text-base font-bold text-slate-900">Or Paste Clinic Notes</h2>
                <div>
                  <label htmlFor="kb-title" className="sr-only">
                    Document Title
                  </label>
                  <input
                    id="kb-title"
                    type="text"
                    required
                    placeholder="Title (e.g. Post-Knee Replacement Precautions)"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label htmlFor="kb-content" className="sr-only">
                    Document Content
                  </label>
                  <textarea
                    id="kb-content"
                    rows={4}
                    required
                    placeholder="Paste treatment notes, FAQs, or instructions here..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={uploading}
                className="w-full rounded-full bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-slate-800 active:scale-[0.99] disabled:opacity-50 cursor-pointer sm:w-auto sm:self-start"
              >
                {uploading ? "Saving..." : "Save to AI Knowledge"}
              </button>
            </form>
          </div>

          {/* Indexed Documents */}
          <div className="mt-8 border-t border-slate-200/80 pt-6 sm:mt-10">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">Indexed Documents</h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                {docs.length} {docs.length === 1 ? "doc" : "docs"}
              </span>
            </div>

            {docs.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-8 text-center">
                <FileText className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm font-medium text-slate-600">
                  No custom documents uploaded yet.
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Upload a PDF or paste clinic notes above to train the AI Assistant!
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {docs.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3 transition-all hover:border-indigo-200 hover:bg-white hover:shadow-xs sm:px-4"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <FileText className="h-4 w-4 sm:h-5 sm:w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900">{doc.title}</p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 sm:text-xs">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                              doc.sourceType === "pdf"
                                ? "bg-indigo-100/80 text-indigo-700"
                                : "bg-cyan-100/80 text-cyan-800"
                            }`}
                          >
                            {doc.sourceType}
                          </span>
                          <span>{doc.chunkCount} chunks</span>
                          <span>·</span>
                          <span>{doc.charCount.toLocaleString()} chars</span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={deletingId === doc.id}
                      onClick={() => handleDelete(doc.id)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-40 cursor-pointer"
                      aria-label={`Delete ${doc.title}`}
                    >
                      {deletingId === doc.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
