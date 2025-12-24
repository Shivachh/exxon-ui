import {
  CloseButton,
  Loader,
  Center,
  Box,
  Text,
  Group,
  Button,
  Tooltip,
} from "@mantine/core";
import { useEffect, useRef, useState } from "react";
import { isBlobWithToken } from "../../utils/chatHelpers";

export interface DocumentTab {
  url: string;
  title: string;
  fullTitle?: string;
  docPath: string;
}

interface DocumentViewerTabsProps {
  openDocs: DocumentTab[];
  activeUrl: string | null;
  onClose: (url: string) => void;
  onSwitch: (url: string) => void;
  pageNumber: number | null;
  setPageNumber: (page: number) => void;
}

export default function DocumentViewerTabs({
  openDocs,
  activeUrl,
  onClose,
  onSwitch,
  pageNumber,
  setPageNumber,
}: DocumentViewerTabsProps) {
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [zoomLevel, setZoomLevel] = useState<string>("page-width");
  const activeDoc = openDocs.find((doc) => doc.url === activeUrl);
  const viewerBase = import.meta.env.VITE_VIEWER_BASE_URL || "/pdfjs";
  const baseUrl = activeDoc ? activeDoc.url.split("#")[0] : "";
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const viewerUrl = activeDoc
    ? `${viewerBase}/web/viewer.html?file=${encodeURIComponent(baseUrl)}#page=${
        pageNumber || 1
      }&zoom=${zoomLevel}`
    : "";

  useEffect(() => {
    if (activeUrl && !openDocs.some((doc) => doc.url === activeUrl)) {
      if (openDocs.length > 0) onSwitch(openDocs[openDocs.length - 1].url);
    }
  }, [activeUrl, openDocs, onSwitch]);

  useEffect(() => {
    if (!activeUrl) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadFailed(false);

    const checkUrl = async () => {
      if (isBlobWithToken(activeUrl)) {
        setLoadFailed(false);
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(activeUrl, { method: "HEAD" });
        if (!res.ok) throw new Error("Not OK");
        setLoadFailed(false);
      } catch (err) {
        console.warn("Document load failed", err);
        setLoadFailed(true);
      } finally {
        setLoading(false);
      }
    };

    checkUrl();
  }, [activeUrl]);

  useEffect(() => {
    if (!scrollContainerRef.current || !activeUrl) return;

    const scrollEl = scrollContainerRef.current;
    const activeTab = scrollEl.querySelector(`[data-url="${activeUrl}"]`);
    if (activeTab instanceof HTMLElement) {
      activeTab.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [activeUrl, openDocs]);

  return (
    <Box
      key={openDocs.map((d) => d.docPath).join("|")}
      className="flex flex-col w-full h-full border-l border-slate-700 bg-white"
    >
      {!activeDoc ? (
        <Center className="p-4 text-slate-700">No document selected.</Center>
      ) : (
        <>
          {/* Header Bar */}
          <div
            className="sticky top-0 z-20 bg-slate-900 border-b border-slate-700"
            style={{
              padding: "0.35rem 0.75rem",
            }}
          >
            <div
              ref={scrollContainerRef}
              className="overflow-x-auto overflow-y-hidden flex items-end space-x-3"
              style={{
                scrollbarWidth: "thin",
                paddingLeft: 0,
                margin: 0,
              }}
            >
              {openDocs.map((doc) => {
                const isActive = activeUrl === doc.url;
                return (
                  <div
                    key={doc.url}
                    data-url={doc.url}
                    onClick={() => onSwitch(doc.url)}
                    className={`relative cursor-pointer px-3 py-[6px] text-sm font-medium transition-colors whitespace-nowrap select-none rounded-t-md ${
                      isActive
                        ? "text-white"
                        : "text-gray-400 hover:text-gray-200"
                    }`}
                    style={{
                      backgroundColor: isActive ? "#1e293b" : "transparent",
                    }}
                  >
                    <Group gap="xs" wrap="nowrap" align="center">
                      <Tooltip
                        label={doc.fullTitle || doc.title}
                        withArrow
                        className="max-w-[600px] text-wrap"
                      >
                        <Text
                          size="sm"
                          style={{
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            maxWidth: 160,
                            lineHeight: 1.3,
                          }}
                        >
                          {doc.title}
                        </Text>
                      </Tooltip>
                      <CloseButton
                        size="xs"
                        variant="subtle"
                        onClick={(e) => {
                          e.stopPropagation();
                          onClose(doc.url);
                        }}
                        title="Close"
                        style={{
                          color: isActive ? "#d1d5db" : "#9ca3af",
                        }}
                      />
                    </Group>
                    <div
                      className={`absolute bottom-0 left-1/2 h-[2px] rounded-sm transition-all duration-200 transform -translate-x-1/2 ${
                        isActive
                          ? "bg-[#228be6] w-full opacity-100"
                          : "bg-transparent w-0 opacity-0"
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Viewer */}
          <Box className="flex-1 relative overflow-auto">
            {loading && (
              <Center className="absolute inset-0 z-10 bg-white/60">
                <Loader color="cyan" />
              </Center>
            )}

            {!loadFailed && (
              <Box className="flex flex-col flex-1 h-full">
                <iframe
                  key={`${activeDoc.url}-page-${pageNumber}`}
                  src={viewerUrl}
                  title={`Preview of ${activeDoc.title}`}
                  className="w-full h-full flex-1 border-none"
                />
              </Box>
            )}

            {!loading && loadFailed && (
              <Center className="p-6 text-center text-slate-800 h-full flex-col">
                <Text>This file cannot be previewed inline.</Text>
                <Button
                  variant="subtle"
                  color="cyan"
                  component="a"
                  href={activeDoc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  mt="md"
                >
                  Open in new tab
                </Button>
              </Center>
            )}
          </Box>
        </>
      )}
    </Box>
  );
}
