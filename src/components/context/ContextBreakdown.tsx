import { Select, Tooltip, Flex, Text, Stack, Title } from "@mantine/core";
import { HelpCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { SessionContextLevel } from "../../data/contexts";

interface Props {
  pbsLevel1: SessionContextLevel;
  setPbsLevel1: (val: SessionContextLevel) => void;
  pbsLevel2: SessionContextLevel;
  setPbsLevel2: (val: SessionContextLevel) => void;
  projectType: string;
  setProjectType: (val: string) => void;
  pbsLevel1Options: SessionContextLevel[];
  setPbsLevel2Options: (val: SessionContextLevel[]) => void;
  pbsLevel2Options: SessionContextLevel[];
  emcapsStage?: string | null;
  setEmcapsStage?: (val: string | null) => void;
}

export default function ContextBreakdown({
  pbsLevel1,
  setPbsLevel1,
  pbsLevel2,
  setPbsLevel2,
  pbsLevel1Options,
  pbsLevel2Options,
  setPbsLevel2Options,
}: Props) {
  const [pendingPBSLevel2Code, setPendingPBSLevel2Code] = useState<
    string | null
  >(null);

  useEffect(() => {
    const selected = pbsLevel1Options.find((o) => o.Code === pbsLevel1.Code);
    const level2Options: SessionContextLevel[] = selected?.Children || [];
    setPbsLevel2Options(level2Options);
  }, [pbsLevel1, pbsLevel1Options]);

  useEffect(() => {
    if (!pendingPBSLevel2Code) return;
    const match = pbsLevel2Options.find((o) => o.Code === pendingPBSLevel2Code);
    if (match) {
      setPbsLevel2(match);
    }
    setPendingPBSLevel2Code(null);
  }, [pbsLevel2Options, pendingPBSLevel2Code]);

  return (
    <Stack gap="md">
      <Flex align="center" gap={8}>
        <Title order={6} c="sky.4" tt="uppercase">
          Physical Breakdown
        </Title>
        <Tooltip
          label="The Physical Breakdown Structure (PBS) in ISO 19008 defines the hierarchical breakdown of physical and functional components of field installations for oil and gas production and processing facilities."
          withArrow
          multiline
          style={{ maxWidth: 300 }}
        >
          <HelpCircle
            size={16}
            style={{ color: "rgba(255,255,255,0.7)", cursor: "pointer" }}
          />
        </Tooltip>
      </Flex>

      <Flex gap="md" direction={{ base: "column", md: "row" }}>
        <Stack gap={4} style={{ flex: 1 }}>
          <Flex align="center" gap={4}>
            <Text size="sm" fw={500} c="white">
              PBS Level 1
            </Text>
            <Tooltip
              label="Select the primary PBS category for your project."
              withArrow
              multiline
              style={{ maxWidth: 220 }}
            >
              <HelpCircle
                size={14}
                style={{ color: "#9ca3af", cursor: "pointer" }}
              />
            </Tooltip>
          </Flex>
          <Select
            data={pbsLevel1Options
              .slice()
              .sort((a, b) =>
                (a.Name || a.Description).localeCompare(b.Name || b.Description)
              )
              .map((opt) => ({
                value: opt.Code,
                label: (opt.Name || opt.Description).toUpperCase(), 
              }))}
            value={pbsLevel1?.Code}
            onChange={(val) => {
              const selected = pbsLevel1Options.find((o) => o.Code === val);
              setPbsLevel1(selected || { Code: "", Name: "", Description: "" });
              setPendingPBSLevel2Code(pbsLevel2?.Code || null);
              setPbsLevel2({ Code: "", Name: "", Description: "" });
            }}
            placeholder="Select Level 1"
            radius="md"
            searchable
            clearable
            styles={{ input: { backgroundColor: "#1e293b", color: "white" } }}
          />
        </Stack>

        <Stack gap={4} style={{ flex: 1 }}>
          <Flex align="center" gap={4}>
            <Text size="sm" fw={500} c="white" >
              PBS Level 2
            </Text>
            <Tooltip
              label="Select a detailed sub-category within your chosen PBS Level 1."
              withArrow
              multiline
              style={{ maxWidth: 220 }}
            >
              <HelpCircle
                size={14}
                style={{ color: "#9ca3af", cursor: "pointer" }}
              />
            </Tooltip>
          </Flex>
          <Select
            data={pbsLevel2Options
              .slice()
              .sort((a, b) =>
                (a.Name || a.Description).localeCompare(b.Name || b.Description)
              )
              .map((opt) => ({
                value: opt.Code,
                label: (opt.Name || opt.Description).toUpperCase(), 
              }))}
            value={pbsLevel2?.Code}
            onChange={(val) => {
              const selected = pbsLevel2Options.find((o) => o.Code === val);
              setPbsLevel2(selected || { Code: "", Name: "", Description: "" });
            }}
            placeholder="Select Level 2"
            disabled={!pbsLevel1?.Code}
            radius="md"
            searchable
            clearable
            styles={{ input: { backgroundColor: "#1e293b", color: "white" } }}
          />
        </Stack>
      </Flex>
    </Stack>
  );
}
