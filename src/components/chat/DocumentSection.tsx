import DocumentViewerTabs, { DocumentTab } from "../common/DocumentViewer";

interface DocumentSectionProps {
  openDocs: DocumentTab[];
  activeDocUrl: string | null;
  onClose: (url: string) => void;
  onSwitch: (url: string) => void;
  pageNumber: number | null;
  setPageNumber: (page: number | null) => void;
}

export default function DocumentSection({
  openDocs,
  activeDocUrl,
  onClose,
  onSwitch,
  pageNumber,
  setPageNumber,
}: DocumentSectionProps) {
  return (
    <div className="flex flex-col flex-1 h-full">
      <DocumentViewerTabs
        key={`${openDocs.map((d) => d.docPath).join("|")}-${activeDocUrl}`}
        openDocs={[...openDocs]} 
        activeUrl={activeDocUrl}
        onClose={onClose}
        onSwitch={onSwitch}
        pageNumber={pageNumber}
        setPageNumber={setPageNumber}
      />
    </div>
  );
}
