import { RenderedCitation, Section } from "../data/messages";

export function getRenderedCitations(
  markdown: string,
  sections: Section[]
): {
  cited: RenderedCitation[];
  retrievedNotUsed: RenderedCitation[];
} {
  const refBlockMatch = markdown.match(
    /(?:\*\*?)?References[:]*\**?\s*\n?([\s\S]*?)(?=\n{2,}|Let me know|$)/i
  );

  const refLines =
    refBlockMatch?.[1]
      ?.split(/\n/)
      .map((line) => line.match(/^\d+\.\s*(.*?)(?:[\.,\n]|$)/)?.[1]?.trim())
      .filter((x): x is string => Boolean(x)) ?? [];

  const orderedDocTitles = refLines.map((line) =>
    line.replace(/\s+/g, " ").trim().toLowerCase()
  );

  const cited: RenderedCitation[] = [];
  const retrievedNotUsed: RenderedCitation[] = [];

  for (const section of sections) {
    const rawDocId = section.docId ?? "";
    const cleanDocId = rawDocId
      .replace(/_/g, " ")
      .replace(/\s+/g, " ")
      .replace(/rev.*$/i, "")
      .replace(/internal.*$/i, "")
      .trim()
      .toLowerCase();

    const displayTitle =
      section.displayTitle || section.title || section.docId || "Document";

    const label = displayTitle.includes(`p.`)
      ? displayTitle
      : `${displayTitle}, p. ${section.pageNumber ?? 1}`;

    const markdownIndex = orderedDocTitles.findIndex((title) =>
      title.includes(cleanDocId)
    );

    const numberFromBackend =
      section.referenceNumber && section.referenceNumber > 0
        ? section.referenceNumber
        : undefined;

    const finalNumber =
      numberFromBackend ?? (markdownIndex >= 0 ? markdownIndex + 1 : undefined);

    const base: RenderedCitation = {
      number: finalNumber,
      label,
      pageNumber: section.pageNumber ?? 1,
      docPath: section.DocPath ?? section.doc_path ?? section.docPath ?? "",
    };

    if (section.referenceType === "Considered") {
      cited.push(base);
    } else {
      retrievedNotUsed.push(base);
    }
  }

  cited.sort((a, b) => {
    if (a.number && b.number) return a.number - b.number;
    if (a.number) return -1;
    if (b.number) return 1;
    return a.label.localeCompare(b.label);
  });

  return { cited, retrievedNotUsed };
}
