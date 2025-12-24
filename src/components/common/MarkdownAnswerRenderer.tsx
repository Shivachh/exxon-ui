import React, { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ComponentPropsWithoutRef } from "react";
import { RenderedCitation } from "../../data/messages";
import { Tooltip } from "@mantine/core";
import remarkCitations from "../../utils/remarkCitations";
import { normalizeSuperscriptCitations } from "../../services/chatService";
import rehypeRaw from "rehype-raw";

interface MarkdownAnswerRendererProps {
  content: string;
  docLinks?: Record<string, string>;
  citations?: RenderedCitation[];
  onCitationClick?: (ref: {
    docPath: string;
    pageNumber: number;
    label: string;
  }) => void;
}

const MarkdownAnswerRenderer: React.FC<MarkdownAnswerRendererProps> = ({
  content,
  docLinks = {},
  citations = [],
  onCitationClick,
}) => {
  const markdownRef = useRef<HTMLDivElement>(null);

  const citationMap = new Map<number, RenderedCitation>();
  citations.forEach((c) => {
    if (c.number) citationMap.set(c.number, c);
  });

  const scrollToReferences = () => {
    const section = document.getElementById("references-section");
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // useEffect(() => {
  //   const handleClick = (e: MouseEvent) => {
  //     alert(2);
  //     const target = e.target as HTMLElement;
  //     console.log("target----------", target);
  //     if (target.classList.contains("inline-citation")) {
  //       const num = Number(target.dataset.cite);
  //       const ref = citations.find((c) => c.number === num);
  //       if (ref) {
  //         onCitationClick?.({
  //           docPath: ref.docPath,
  //           pageNumber: ref.pageNumber,
  //           label: ref.label,
  //         });
  //       }
  //       // const section = document.getElementById("references-section");
  //       // if (section) section.scrollIntoView({ behavior: "smooth" });
  //     }
  //   };

  //   document.addEventListener("click", handleClick);
  //   return () => document.removeEventListener("click", handleClick);
  // }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const citationEl = target.closest(
        ".inline-citation"
      ) as HTMLElement | null;
      if (!citationEl) return;

      const num = Number(citationEl.dataset.cite);
      const ref = citations.find((c) => c.number === num);
      if (ref) {
        onCitationClick?.({
          docPath: ref.docPath,
          pageNumber: ref.pageNumber,
          label: ref.label,
        });
      }
    };

    const container = markdownRef.current;
    container?.addEventListener("click", handleClick);
    return () => container?.removeEventListener("click", handleClick);
  }, [citations, onCitationClick]);

  return (
    <div
      ref={markdownRef}
      className="assistant-markdown prose prose-sm max-w-none text-[16px]"
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkCitations]}
        rehypePlugins={[rehypeRaw]}
        components={{
          p: ({ ...props }) => <p className="mb-2 leading-snug" {...props} />,
          strong: ({ ...props }) => (
            <strong className="font-semibold" {...props} />
          ),
          ul: ({ ...props }) => (
            <ul className="list-disc pl-6 ml-2 space-y-1" {...props} />
          ),
          ol: ({ ...props }) => (
            <ol className="list-decimal pl-6 ml-2 space-y-1" {...props} />
          ),
          li: ({ ...props }) => (
            <li className="mb-0.5 leading-snug" {...props} />
          ),
          text: ({ children }) => {
            const raw = String(children);
            if (!/\[\d+\]/.test(raw)) return <>{raw}</>;

            const segments: React.ReactNode[] = [];
            let lastIndex = 0;
            const citationRegex = /\[(\d+)\]/g;
            let match: RegExpExecArray | null;

            while ((match = citationRegex.exec(raw)) !== null) {
              const start = match.index;
              const end = citationRegex.lastIndex;
              const num = Number(match[1]);
              if (start > lastIndex) segments.push(raw.slice(lastIndex, start));

              const ref = citationMap.get(num);
              if (ref) {
                segments.push(
                  <Tooltip
                    key={`inline-ref-${num}-${start}`}
                    label={ref.label}
                    withArrow
                    className="max-w-[600px] text-wrap"
                  >
                    <span
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onCitationClick?.({
                          docPath: ref.docPath,
                          pageNumber: ref.pageNumber,
                          label: ref.label,
                        });
                        scrollToReferences();
                      }}
                      className="inline-citation"
                    >
                      [{ref.number ?? num}]
                    </span>
                  </Tooltip>
                );
              } else {
                segments.push(match[0]);
              }

              lastIndex = end;
            }

            if (lastIndex < raw.length) segments.push(raw.slice(lastIndex));
            return <>{segments}</>;
          },
        }}
      >
        {normalizeSuperscriptCitations(content)}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownAnswerRenderer;
