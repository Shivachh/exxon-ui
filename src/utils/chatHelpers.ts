import jsPDF from "jspdf";
import { Message } from "../data/messages";
import { ContextMappings } from "../data/contexts";
import autoTable from "jspdf-autotable";
import { Folder } from "../data/folders";
import { AccountInfo } from "@azure/msal-browser";

interface RenderOptions {
  maxWidth?: number;
  lineHeight?: number;
  fontSize?: number;
  pageMargin?: number;
  pageHeight?: number;
}

/* =========================
   Text sanitization (fix artifacts)
   ========================= */

// Strip HTML tags
const stripHtml = (s: string) => s.replace(/<[^>]+>/g, " ");

// Strip markdown heading markers
const stripMdHeading = (s: string) => s.replace(/^#{1,6}\s+/, "");

// Normalize whitespace sequences to a single space and trim
const normalizeWs = (s: string) => s.replace(/\s+/g, " ").trim();

// Remove zero-width and NBSP
const removeZeroWidth = (s: string) =>
  s.replace(/[\u200B-\u200D\uFEFF]/g, "").replace(/\u00A0/g, "");

// Replace problematic or unsupported Unicode characters with ASCII-safe alternatives.
// This helps jsPDF core fonts (Helvetica) render text reliably.
// Add this regex (replaces your existing specialCharRegex line)
const specialCharRegex =
  /[\u2018\u2019\u201C\u201D\u2013\u2014\u2026\u00D7\u2212\u2103\u2109\u00BC\u00BD\u00BE\u2248\u2264\u2265\u00B1\u00F7\u2219]/g;

// Replace mapSpecialChar with this
const mapSpecialChar = (ch: string): string => {
  switch (ch) {
    case "\u2018": // ‘
    case "\u2019": // ’
      return "'";
    case "\u201C": // “
    case "\u201D": // ”
      return '"';
    case "\u2013": // –
    case "\u2014": // —
    case "\u2212": // −
      return "-";
    case "\u2026": // …
      return "...";
    case "\u00D7": // ×
      return "x";
    case "\u2103": // ℃
      return "°C";
    case "\u2109": // ℉
      return "°F";
    case "\u00BC": // ¼
      return "1/4";
    case "\u00BD": // ½
      return "1/2";
    case "\u00BE": // ¾
      return "3/4";
    case "\u2248": // ≈
      return "~"; // ASCII-friendly
    case "\u2264": // ≤
      return "<=";
    case "\u2265": // ≥
      return ">=";
    case "\u00B1": // ±
      return "+/-";
    case "\u00F7": // ÷
      return "/";
    case "\u2219": // · (middle dot)
      return "."; // or keep "·" if you embed a Unicode font
    default:
      return ch;
  }
};
const replaceSpecialChars = (s: string) =>
  s.replace(specialCharRegex, mapSpecialChar);

// Match Latin-1 superscripts (¹ ² ³) and Unicode superscripts (⁰-⁹)
const supDigitsRegex = /[\u00B9\u00B2\u00B3\u2070-\u2079]+/g;
const supToDigit = (ch: string): string => {
  switch (ch) {
    case "\u2070":
      return "0"; // ⁰
    case "\u00B9":
      return "1"; // ¹
    case "\u00B2":
      return "2"; // ²
    case "\u00B3":
      return "3"; // ³
    case "\u2074":
      return "4"; // ⁴
    case "\u2075":
      return "5"; // ⁵
    case "\u2076":
      return "6"; // ⁶
    case "\u2077":
      return "7"; // ⁷
    case "\u2078":
      return "8"; // ⁸
    case "\u2079":
      return "9"; // ⁹
    default:
      return "";
  }
};
// Superscripts ³⁴ -> "[3] [4]"
const replaceSuperscriptsWithCitations = (s: string) =>
  s.replace(supDigitsRegex, (m) =>
    m
      .split("")
      .map(supToDigit)
      .filter(Boolean)
      .map((d) => `[${d}]`)
      .join(" ")
  );

// Ensure adjacent citations have a space: [3][4] -> [3] [4]
const spaceAdjacentCitations = (s: string) => s.replace(/\]\s*\[/g, "] [");

// Compress spaced-out letters: "t h i c k n e s s" -> "thickness"
// Only for sequences >= 4 letters to avoid impacting "U S A"
const compressSpacedLetters = (s: string) =>
  s.replace(/\b(?:[A-Za-z]\s){3,}[A-Za-z]\b/g, (m) => m.replace(/\s+/g, ""));

// Final per-line sanitizer
const sanitizeLine = (s: string) => {
  let t = s;
  t = removeZeroWidth(t);
  t = replaceSpecialChars(t);
  t = replaceSuperscriptsWithCitations(t);
  t = spaceAdjacentCitations(t);
  t = stripHtml(t);
  t = compressSpacedLetters(t);
  t = t.normalize("NFKC");
  t = normalizeWs(t);
  return t;
};

/* =========================
   Rendering (artifact-free)
   ========================= */

function renderPlainWrapped(
  doc: jsPDF,
  line: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  pageHeight: number,
  pageMargin: number
): number {
  const lines = doc.splitTextToSize(line, maxWidth);
  for (const ln of lines) {
    if (y > pageHeight - pageMargin) {
      doc.addPage();
      y = pageMargin;
    }
    // Force char spacing to 0 before each draw (prevents “s p a c e d” letters)
    if ((doc as any).setCharSpace) (doc as any).setCharSpace(0);

    doc.text(ln, x, y);
    y += lineHeight;
  }
  return y;
}

function renderStyledText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  options: RenderOptions = {}
): number {
  const {
    maxWidth = 180,
    lineHeight = 6,
    fontSize = 10,
    pageMargin = 14,
    pageHeight = doc.internal.pageSize.height,
  } = options;

  const lines = text.split("\n");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(fontSize);

  for (let raw of lines) {
    const isHeading = /^#{1,6}\s+/.test(raw);
    const cleaned = sanitizeLine(raw);

    if (!cleaned) {
      // treat empty line as spacing
      y += lineHeight;
      continue;
    }

    if (isHeading) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(fontSize + 4);
      y = renderPlainWrapped(
        doc,
        stripMdHeading(cleaned),
        x,
        y,
        maxWidth,
        lineHeight,
        pageHeight,
        pageMargin
      );
      doc.setFont("helvetica", "normal");
      doc.setFontSize(fontSize);
      y += lineHeight; // extra space after headings
      continue;
    }

    y = renderPlainWrapped(
      doc,
      cleaned,
      x,
      y,
      maxWidth,
      lineHeight,
      pageHeight,
      pageMargin
    );
  }

  return y;
}

/* =========================
   Tables (strict-fit)
   ========================= */

const splitTableRow = (s: string): string[] => {
  let inner = s.trim();
  if (inner.startsWith("|")) inner = inner.slice(1);
  if (inner.endsWith("|")) inner = inner.slice(0, -1);
  return inner.split("|").map((c) => c.replace(/\t/g, " ").trim());
};

const isMdTableDivider = (s: string): boolean => {
  const cells = splitTableRow(s);
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
};

const renderContentWithTables = (
  doc: jsPDF,
  text: string,
  margin: number,
  y: number,
  opts: {
    maxWidth: number;
    lineHeight: number;
    fontSize: number;
    pageMargin: number;
    pageHeight: number;
    renderStyledText: (
      doc: jsPDF,
      text: string,
      x: number,
      y: number,
      options: any
    ) => number;
  }
): number => {
  const pageWidth = doc.internal.pageSize.width;
  const usableWidth = pageWidth - margin * 2;
  const lines = text.split(/\r?\n/);

  const PADDING = 2; // mm
  const FUDGE = 0.2;
  const baseFont = 9;

  let buffer: string[] = [];

  const flushParagraph = () => {
    if (!buffer.length) return;
    const paragraph = buffer.join("\n");
    y = opts.renderStyledText(doc, paragraph, margin, y, {
      maxWidth: usableWidth,
      lineHeight: opts.lineHeight,
      fontSize: opts.fontSize,
      pageMargin: opts.pageMargin,
      pageHeight: opts.pageHeight,
    });
    buffer = [];
  };

  for (let i = 0; i < lines.length; ) {
    const line = lines[i];

    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      isMdTableDivider(lines[i + 1])
    ) {
      flushParagraph();

      const rawHeaders = splitTableRow(line);
      i += 2; // skip divider

      const rowsRaw: string[][] = [];
      while (i < lines.length) {
        const rowLine = lines[i].trim();
        if (!rowLine || !rowLine.includes("|")) break;
        rowsRaw.push(splitTableRow(rowLine));
        i++;
      }

      const colCount = Math.max(1, rawHeaders.length);
      const tableFont =
        colCount >= 16 ? 6 : colCount >= 12 ? 7 : colCount >= 9 ? 8 : baseFont;

      const colWidth = (usableWidth - FUDGE) / colCount;
      const textWidth = colWidth - PADDING * 2;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(tableFont);

      const headersWrapped = rawHeaders.map((h) =>
        doc.splitTextToSize(sanitizeLine(h), textWidth)
      );
      const bodyWrapped = rowsRaw.map((row) =>
        rawHeaders.map((_, idx) =>
          doc.splitTextToSize(sanitizeLine(row[idx] ?? ""), textWidth)
        )
      );

      const columnStyles = Object.fromEntries(
        rawHeaders.map((_, idx) => [idx, { cellWidth: colWidth }])
      ) as Record<number, { cellWidth: number }>;

      autoTable(doc, {
        head: [headersWrapped],
        body: bodyWrapped,
        startY: y,
        margin: { left: margin, right: margin },
        tableWidth: usableWidth - FUDGE,
        columnStyles,
        styles: {
          font: "helvetica",
          fontSize: tableFont,
          cellPadding: PADDING,
          overflow: "linebreak",
          halign: "left",
          valign: "top",
        },
        headStyles: { fillColor: [243, 244, 246], textColor: [0, 0, 0] },
        theme: "grid",
        pageBreak: "auto",
        rowPageBreak: "auto",
      });

      const last = (doc as any).lastAutoTable;
      y = (last?.finalY ?? y) + opts.lineHeight / 2;
      continue;
    }

    buffer.push(line);
    i++;
  }

  flushParagraph();

  // Safety: reset any char spacing if modified by plugins
  if ((doc as any).setCharSpace) {
    (doc as any).setCharSpace(0);
  }

  return y;
};

/* =========================
   Generic utils
   ========================= */

export type AccountLike =
  | { username?: string | null }
  | string
  | null
  | undefined;

function displayNameFromAccount(account?: AccountLike) {
  if (typeof account === "string") return account || "Anonymous";
  const uname = account?.username || "";
  return uname ? uname.split("@")[0].split(".").join(" ") : "Anonymous";
}

type AnyRecord = Record<string, any>;

const pickSession = (input?: AnyRecord | AnyRecord[] | null): AnyRecord => {
  if (!input) return {};
  if (Array.isArray(input)) {
    if (input.length === 0) return {};
    const sorted = [...input].sort((a, b) => {
      const ma = Date.parse(a.modifiedAt || a.createdAt || 0);
      const mb = Date.parse(b.modifiedAt || b.createdAt || 0);
      return mb - ma;
    });
    return sorted[0] || {};
  }
  return input || {};
};

const valueOrNotPresent = (v: any): string => {
  if (v === null || v === undefined) return "not present";
  if (typeof v === "number") return v === 0 ? "not present" : String(v);
  if (typeof v === "string") return v.trim() === "" ? "not present" : v;
  if (Array.isArray(v)) {
    if (v.length === 0) return "not present";
    const items = v
      .map((it) =>
        typeof it === "object"
          ? it.label ?? it.name ?? it.title ?? it.Code ?? it.code ?? ""
          : String(it)
      )
      .filter((s) => s && String(s).trim() !== "");
    return items.length ? items.join(", ") : "not present";
  }
  if (typeof v === "object") {
    const s = String(
      v.label ?? v.name ?? v.title ?? v.Code ?? v.code ?? v.value ?? ""
    );
    return s.trim() === "" ? "not present" : s;
  }
  return String(v);
};

const firstOf = (obj: AnyRecord, keys: string[]): any => {
  for (const k of keys) {
    if (Object.prototype.hasOwnProperty.call(obj, k)) return obj[k];
  }
  return undefined;
};

const printWrapped = (
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  pageHeight: number,
  pageMargin: number
): number => {
  const lines = doc.splitTextToSize(text, maxWidth);
  for (const ln of lines) {
    if (y > pageHeight - pageMargin) {
      doc.addPage();
      y = pageMargin;
    }
    doc.text(ln, x, y);
    y += lineHeight;
  }
  return y;
};

/* =========================
   References (inline, grouped by type, continuous numbering)
   ========================= */

const makeRefLabelFromSection = (s: any): string => {
  if (!s || typeof s !== "object") return "";
  let base = s.displayTitle ?? s.title ?? s.heading ?? s.docId ?? "";

  if (!base && s.chunkTitle) {
    const candidates = String(s.chunkTitle)
      .split("\n")
      .map((ln) => sanitizeLine(stripMdHeading(ln)))
      .filter(Boolean);
    base = candidates[0] || "";
  } else {
    base = sanitizeLine(stripMdHeading(String(base)));
  }

  const p = Number(s.pageNumber);
  if (base && Number.isFinite(p)) {
    base = `${base} | p. ${p}`;
  }

  return base;
};

const extractRefsByReferenceType = (
  chat: any
): { considered: string[]; notConsidered: string[] } => {
  const considered: string[] = [];
  const notConsidered: string[] = [];

  const sections = chat?.content?.sections;
  if (Array.isArray(sections)) {
    for (const s of sections) {
      if (!s || typeof s !== "object") continue;
      const rt = String(s.referenceType ?? "").toLowerCase();
      const label = makeRefLabelFromSection(s);
      if (!label) continue;
      if (rt === "considered") {
        considered.push(label);
      } else if (
        rt === "not considered" ||
        (rt.includes("not") && rt.includes("considered"))
      ) {
        notConsidered.push(label);
      }
    }
  }
  return { considered, notConsidered };
};

const drawNumberedReference = (
  doc: jsPDF,
  prefixNum: number,
  label: string,
  y: number,
  margin: number,
  pageWidth: number,
  pageHeight: number,
  lineHeight: number
): number => {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  const maxWidth = pageWidth - margin * 2;
  const prefix = `[${prefixNum}]`;
  const space = " ";
  const prefixWidth = doc.getTextWidth(prefix + space);
  const xPrefix = margin + 6;
  const xText = xPrefix + prefixWidth;
  const wrapWidth = Math.max(10, maxWidth - (xText - margin));

  const lines = doc.splitTextToSize(label, wrapWidth);
  for (let i = 0; i < lines.length; i++) {
    if (y > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    if (i === 0) doc.text(prefix, xPrefix, y);
    doc.text(lines[i], xText, y);
    y += lineHeight;
  }
  return y;
};

const renderInlineRefsByType = (
  doc: jsPDF,
  chat: any,
  y: number,
  margin: number,
  pageWidth: number,
  pageHeight: number,
  lineHeight: number
): number => {
  const { considered, notConsidered } = extractRefsByReferenceType(chat);
  if (!considered.length && !notConsidered.length) return y;

  y += lineHeight; // blank line before references block

  let counter = 1;

  // Cited References
  if (considered.length) {
    if (y > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Cited References", margin, y);
    y += lineHeight;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    for (const label of considered) {
      y = drawNumberedReference(
        doc,
        counter,
        label,
        y,
        margin,
        pageWidth,
        pageHeight,
        lineHeight
      );
      counter++;
    }
    y += lineHeight; // gap between groups
  }

  // References Retrieved But Not Used
  if (notConsidered.length) {
    if (y > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("References Retrieved But Not Used", margin, y);
    y += lineHeight;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    for (const label of notConsidered) {
      y = drawNumberedReference(
        doc,
        counter,
        label,
        y,
        margin,
        pageWidth,
        pageHeight,
        lineHeight
      );
      counter++;
    }
    y += Math.round(lineHeight / 2);
  }

  return y;
};

/* =========================
   Main export
   ========================= */

export const handleDownloadChatasPdf = (
  chats: Message[],
  folderName: string | null,
  contextTags?: ContextMappings | ContextMappings[] | null,
  account?: AccountLike,
  folderDetails?: AnyRecord | null,
  sessionNameArg?: string | null
): void => {
  const doc = new jsPDF();
  const margin = 14;
  const lineHeight = 6;
  const pageWidth = doc.internal.pageSize.width;
  const pageHeight = doc.internal.pageSize.height;
  let y = margin;

  const currentTime = new Date().toLocaleString();
  const who = displayNameFromAccount(account);

  // Header bar
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(200, 0, 0);
  doc.text("CADET", 10, y);
  doc.setFontSize(8);
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "normal");
  const rightX = pageWidth - margin;
  doc.text(`Generated by: ${who}`, rightX, y, { align: "right" });
  doc.text(`Generated at: ${currentTime}`, rightX, y + 5, { align: "right" });
  y += lineHeight * 3;

  // GENERAL INFO (only Folder Name and Chat Name)
  const ctxFromContext = pickSession(contextTags as any);
  const ctx = {
    ...(ctxFromContext || {}),
    ...(folderDetails || {}),
  } as AnyRecord;
  const chatName =
    sessionNameArg ??
    firstOf(ctx, [
      "chatname",
      "chatName",
      "name",
      "projectName",
      "title",
      "sessionName",
    ]) ??
    "";
  const folderDisplay = folderName;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("GENERAL INFO:", margin, y);
  y += lineHeight;

  doc.setFont("helvetica", "normal");
  const maxWidth = pageWidth - margin * 2;
  y = printWrapped(
    doc,
    `Folder Name: ${valueOrNotPresent(folderDisplay)}`,
    margin,
    y,
    maxWidth,
    lineHeight,
    pageHeight,
    margin
  );
  y = printWrapped(
    doc,
    `Chat Name: ${valueOrNotPresent(chatName)}`,
    margin,
    y,
    maxWidth,
    lineHeight,
    pageHeight,
    margin
  );
  y += lineHeight / 2;

  // Divider
  doc.setDrawColor(200);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;

  // Chat History
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text("Chat History:", margin, y);
  y += 10;

  chats.forEach((chat, index) => {
    if (!chat || !chat.content || !chat.role) return;

    const isUser = chat.role === "user";
    const label = isUser ? "User:" : "Assistant:";
    const labelColor: [number, number, number] = isUser
      ? [146, 64, 14]
      : [30, 64, 175];

    if (y + lineHeight * 2 > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }

    doc.setTextColor(...labelColor);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text(label, margin, y);
    y += lineHeight;

    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    let contentText: string =
      typeof chat.content === "string"
        ? chat.content
        : (chat as any).content?.title || "[Non-text content omitted]";

    // Trim trailing whitespace. Per-line sanitization happens in renderStyledText.
    contentText = contentText.replace(/[ \t]+$/gm, "");

    // Render message content (sanitized, line-based), with strict-fit tables
    y = renderContentWithTables(doc, contentText, margin, y, {
      maxWidth: pageWidth - margin * 2,
      lineHeight,
      fontSize: 10,
      pageMargin: margin,
      pageHeight,
      renderStyledText,
    });

    // References inline (grouped by type, continuous numbering)
    y = renderInlineRefsByType(
      doc,
      chat,
      y,
      margin,
      pageWidth,
      pageHeight,
      lineHeight
    );

    y += lineHeight / 2;
    if (index % 2 === 1) y += lineHeight;
  });

  // File name — prefer chatName, fallback to folderName
  const sanitize = (s: string) =>
    (s || "")
      .replace(/[\\/:*?"<>|]/g, "")
      .replace(/\s+/g, " ")
      .trim();

  const safeSession =
    sanitize(String(chatName)) ||
    sanitize(folderName || "") ||
    "chat-transcript";
  const safeWho = sanitize(who);
  const safeTime = new Date().toISOString().replace(/[:.]/g, "-");
  const fileName = `${safeSession}${
    safeWho ? "-" + safeWho : ""
  }-${safeTime}.pdf`;
  doc.save(fileName);
};
export function truncateEnd(str: string, max: number = 50) {
  if (!str) return "";
  return str.length > max ? str.slice(0, max) + "…" : str;
}

export function isBlobWithToken(url: string) {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname;

    return (
      parsed.protocol === "https:" &&
      hostname.endsWith(".blob.core.windows.net") &&
      hostname.split(".").length >= 4
    );
  } catch {
    return false;
  }
}
