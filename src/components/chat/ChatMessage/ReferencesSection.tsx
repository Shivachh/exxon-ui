import React from "react";
import { Box, Collapse, Text, Tooltip } from "@mantine/core";
import { ChevronDown, ChevronUp } from "lucide-react";
import { RenderedCitation } from "../../../data/messages";

interface ReferencesSectionProps {
  cited: RenderedCitation[];
  retrievedNotUsed: RenderedCitation[];
  collapseOpen: boolean;
  setCollapseOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onRefClick: (ref: {
    docPath: string;
    pageNumber: number;
    label: string;
  }) => void;
}

function truncateEnd(str: string, max: number = 50) {
  return str.length > max ? str.slice(0, max) + "…" : str;
}

const ReferencesSection: React.FC<ReferencesSectionProps> = ({
  cited,
  retrievedNotUsed,
  collapseOpen,
  setCollapseOpen,
  onRefClick,
}) => {
  return (
    <Box mt="md" id="references-section">
      <Collapse in={collapseOpen} transitionDuration={200}>
        <Box mt="sm" className="space-y-4">
          {cited.length > 0 && (
            <Box>
              <Text fw={600} size="xs" mb={6} style={{ color: "#374151" }}>
                Cited References
              </Text>

              <Box className="flex flex-wrap gap-2">
                {cited.map((ref, index) => (
                  <Tooltip
                    key={`ref-cited-${index}`}
                    label={ref.label}
                    withArrow
                    className="max-w-[600px] text-wrap"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onRefClick(ref);
                      }}
                      className="bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#2563EB] text-xs font-semibold px-3 py-1.5 rounded-full border border-[#BFDBFE] shadow-sm transition"
                      style={{ fontFamily: "EMprint" }}
                    >
                      {ref.number ? `[${ref.number}]` : "•"}{" "}
                      {truncateEnd(ref.label, 50)}
                    </button>
                  </Tooltip>
                ))}
              </Box>
            </Box>
          )}

          {retrievedNotUsed.length > 0 && (
            <Box>
              <Text
                fw={600}
                size="xs"
                mt={14}
                mb={6}
                style={{ color: "#374151" }}
              >
                References Retrieved but Not Used
              </Text>

              <Box className="flex flex-wrap gap-2">
                {retrievedNotUsed.map((ref, index) => (
                  <Tooltip
                    key={`ref-unused-${index}`}
                    label={ref.label}
                    withArrow
                    className="max-w-[600px] text-wrap"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onRefClick(ref);
                      }}
                      className="bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#2563EB] text-xs font-semibold px-3 py-1.5 rounded-full border border-[#BFDBFE] shadow-sm transition"
                      style={{ fontFamily: "EMprint" }}
                    >
                      {truncateEnd(ref.label, 50)}
                    </button>
                  </Tooltip>
                ))}
              </Box>
            </Box>
          )}
        </Box>
      </Collapse>

      <Box mt="lg">
        <button
          type="button"
          onClick={() => setCollapseOpen((o) => !o)}
          className="text-[#2563EB] hover:text-[#1E40AF] text-[12px] font-semibold flex items-center gap-1 bg-transparent border-none cursor-pointer"
          style={{
            lineHeight: "1.2",
            letterSpacing: "0.2px",
            fontFamily: "EMprint",
          }}
        >
          {collapseOpen ? (
            <>
              <ChevronUp size={11} color="#2563EB" />
              Hide References
            </>
          ) : (
            <>
              <ChevronDown size={11} color="#2563EB" />
              View References
            </>
          )}
        </button>
      </Box>
    </Box>
  );
};

export default ReferencesSection;
