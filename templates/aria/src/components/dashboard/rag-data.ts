/* DEMO_CONTENT */
/*
 * Demo RAG documents + embedding stats shown on the /dashboard/rag-manager
 * page before a developer connects their own corpus. All document names, sizes,
 * chunk counts, and similarity scores are illustrative. Replace with live
 * data from your ingestion pipeline before publishing.
 */
import {
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  File,
  FileSpreadsheet,
  FileCode2,
  Globe,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

const EMBED_MODEL = `${SITE_CONFIG.name} Embed v1`;

export type DocStatus = "embedded" | "processing" | "failed";

export interface Document {
  id: number;
  name: string;
  type: string;
  size: string;
  sizeBytes: number;
  chunks: number;
  status: DocStatus;
  date: string;
  similarity: number;
  model: string;
}

export const DOCUMENTS: Document[] = [
  { id: 1, name: "product-docs-v4.pdf", type: "PDF", size: "2.4 MB", sizeBytes: 2516582, chunks: 847, status: "embedded", date: "Feb 28", similarity: 0.94, model: EMBED_MODEL },
  { id: 2, name: "brand-guidelines-2025.pdf", type: "PDF", size: "8.1 MB", sizeBytes: 8493465, chunks: 312, status: "embedded", date: "Feb 27", similarity: 0.89, model: EMBED_MODEL },
  { id: 3, name: "api-reference.md", type: "Markdown", size: "156 KB", sizeBytes: 159744, chunks: 94, status: "embedded", date: "Feb 26", similarity: 0.97, model: EMBED_MODEL },
  { id: 4, name: "Q4-earnings-report.docx", type: "DOCX", size: "1.8 MB", sizeBytes: 1887436, chunks: 0, status: "processing", date: "Feb 28", similarity: 0, model: EMBED_MODEL },
  { id: 5, name: "competitor-analysis.pdf", type: "PDF", size: "4.2 MB", sizeBytes: 4404019, chunks: 523, status: "embedded", date: "Feb 25", similarity: 0.91, model: EMBED_MODEL },
  { id: 6, name: "customer-interviews.csv", type: "CSV", size: "340 KB", sizeBytes: 348160, chunks: 0, status: "failed", date: "Feb 24", similarity: 0, model: EMBED_MODEL },
  { id: 7, name: "engineering-wiki-export.html", type: "HTML", size: "12.6 MB", sizeBytes: 13212057, chunks: 1847, status: "embedded", date: "Feb 22", similarity: 0.86, model: EMBED_MODEL },
];

export const STATUS_CONFIG: Record<DocStatus, { icon: typeof CheckCircle2; color: string; bg: string; label: string }> = {
  embedded: { icon: CheckCircle2, color: "text-severity-success", bg: "bg-severity-success/10", label: "Embedded" },
  processing: { icon: Clock, color: "text-severity-warning", bg: "bg-severity-warning/10", label: "Processing" },
  failed: { icon: AlertCircle, color: "text-severity-error", bg: "bg-severity-error/10", label: "Failed" },
};

export const FILE_ICONS: Record<string, typeof FileText> = {
  PDF: File,
  Markdown: FileCode2,
  DOCX: FileText,
  CSV: FileSpreadsheet,
  HTML: Globe,
};

export function getSimilarityColor(similarity: number): string {
  if (similarity >= 0.95) return "var(--similarity-high)";
  if (similarity >= 0.9) return "var(--similarity-mid)";
  return "var(--similarity-low)";
}
