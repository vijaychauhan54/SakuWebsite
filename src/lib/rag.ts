import fs from "fs";
import path from "path";

export interface KnowledgeDoc {
  id: string;
  title: string;
  sourceType: "pdf" | "text";
  content: string;
  chunks: string[];
  createdAt: string;
}

const KNOWLEDGE_DIR = path.join(process.cwd(), "src", "data", "knowledge");
const KNOWLEDGE_FILE = path.join(KNOWLEDGE_DIR, "docs.json");

const STOP_WORDS = new Set([
  "the", "is", "are", "was", "were", "a", "an", "and", "or", "but", "in", "on",
  "at", "to", "for", "of", "with", "by", "from", "as", "it", "this", "that",
  "what", "when", "where", "who", "how", "why", "can", "do", "does", "you", "your",
  "i", "me", "my", "we", "they", "have", "has", "will", "would", "should",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function splitIntoSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Sentence-boundary recursive chunking with overlap so paragraphs and
 * medical/exercise instructions are never cut mid-sentence.
 */
export function chunkText(
  text: string,
  maxChars = 800,
  overlapChars = 120
): string[] {
  const cleaned = text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (!cleaned) return [];

  const paragraphs = cleaned.split(/\n\n+/);
  const units: string[] = [];

  for (const para of paragraphs) {
    if (para.length <= maxChars) {
      units.push(para);
    } else {
      // Split long paragraphs on sentence boundaries instead of raw character slices
      const sentences = splitIntoSentences(para);
      for (const sentence of sentences) {
        if (sentence.length <= maxChars) {
          units.push(sentence);
        } else {
          // Extreme fallback: split at word boundaries
          const words = sentence.split(/\s+/);
          let line = "";
          for (const word of words) {
            if ((line + " " + word).length > maxChars && line) {
              units.push(line);
              line = word;
            } else {
              line = line ? `${line} ${word}` : word;
            }
          }
          if (line) units.push(line);
        }
      }
    }
  }

  const chunks: string[] = [];
  let current = "";

  for (const unit of units) {
    const separator = current ? "\n\n" : "";
    if ((current + separator + unit).length <= maxChars) {
      current = current + separator + unit;
    } else {
      if (current) {
        chunks.push(current);
        // Preserve trailing sentence/context overlap into the next chunk
        const tail = current.slice(-overlapChars).replace(/^\S*\s+/, "").trim();
        current = tail && (tail + "\n\n" + unit).length <= maxChars
          ? `${tail}\n\n${unit}`
          : unit;
      } else {
        current = unit;
      }
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

export function loadKnowledgeDocs(): KnowledgeDoc[] {
  try {
    if (!fs.existsSync(KNOWLEDGE_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(KNOWLEDGE_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveKnowledgeDocs(docs: KnowledgeDoc[]): void {
  if (!fs.existsSync(KNOWLEDGE_DIR)) {
    fs.mkdirSync(KNOWLEDGE_DIR, { recursive: true });
  }
  fs.writeFileSync(KNOWLEDGE_FILE, JSON.stringify(docs, null, 2), "utf-8");
}

export function addKnowledgeDoc(
  title: string,
  content: string,
  sourceType: "pdf" | "text"
): KnowledgeDoc {
  const docs = loadKnowledgeDocs();
  const doc: KnowledgeDoc = {
    id: `doc-${Date.now().toString(36)}`,
    title: title.slice(0, 120),
    sourceType,
    content: content.slice(0, 100_000),
    chunks: chunkText(content),
    createdAt: new Date().toISOString(),
  };
  docs.unshift(doc);
  saveKnowledgeDocs(docs);
  return doc;
}

export function deleteKnowledgeDoc(id: string): boolean {
  const docs = loadKnowledgeDocs();
  const filtered = docs.filter((d) => d.id !== id);
  if (filtered.length === docs.length) return false;
  saveKnowledgeDocs(filtered);
  return true;
}

export interface RetrievedChunk {
  docTitle: string;
  text: string;
  score: number;
}

export function retrieveRelevantChunks(query: string, topK = 3): RetrievedChunk[] {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return [];

  const docs = loadKnowledgeDocs();
  const scored: RetrievedChunk[] = [];

  for (const doc of docs) {
    for (const chunk of doc.chunks) {
      const chunkTokens = new Set(tokenize(chunk));
      let matches = 0;
      for (const qt of queryTokens) {
        if (chunkTokens.has(qt)) {
          matches += 1;
        }
      }
      if (matches > 0) {
        const score = matches / Math.sqrt(queryTokens.length);
        scored.push({ docTitle: doc.title, text: chunk, score });
      }
    }
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, topK);
}
