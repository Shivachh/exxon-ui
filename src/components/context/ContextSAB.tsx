import { useEffect, useState } from "react";
import { Select, Stack, Text, Tooltip, Flex } from "@mantine/core";
import { fetchSAB } from "../../services/contextService";
import { HelpCircle } from "lucide-react";
import { HierarchicalOption } from "../../data/contexts";

type Props = {
  selected: {
    sabLevel1: number | 0;
    sabLevel2: number | 0;
  };
  setSelected: (value: {
    sabLevel1: number | 0;
    sabLevel2: number | 0;
  }) => void;
};

export default function ContextSAB({ selected, setSelected }: Props) {
  const [rawSAB, setRawSAB] = useState<HierarchicalOption[]>([]);
  const [sabLevel1Options, setSabLevel1Options] = useState<
    { value: string; label: string }[]
  >([]);
  const [sabLevel2Options, setSabLevel2Options] = useState<
    { value: string; label: string }[]
  >([]);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchSAB();
        if (!Array.isArray(data)) return;

        setRawSAB(data);
        setSabLevel1Options(
          data
            .map((item) => ({
              value: String(item.code),
              label: item.name.toUpperCase(),
            }))
            .sort((a, b) => a.label.localeCompare(b.label))
        );
      } catch (err) {
        console.error("Failed to fetch SAB:", err);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!selected.sabLevel1) {
      setSabLevel2Options([]);
      setSelected({ ...selected, sabLevel2: 0 });
      return;
    }

    const parent = rawSAB.find((item) => item.code === selected.sabLevel1);

    if (parent?.children?.length) {
      setSabLevel2Options(
        parent.children.map((child) => ({
          value: String(child.code),
          label: child.name.toUpperCase(),
        }))
         .sort((a, b) => a.label.localeCompare(b.label))
      );
    } else {
      setSabLevel2Options([]);
    }
  }, [selected.sabLevel1, rawSAB]);

  return (
    <Stack gap="xs">
      <Flex align="center" gap={6}>
        <Text size="sm" fw={600} c="white" tt="uppercase">
          Standard Activity Breakdown
        </Text>
        <Tooltip
          label="Select SAB Level 1 first, then optionally choose Level 2 if available."
          withArrow
          multiline
          style={{ maxWidth: 260 }}
        >
          <HelpCircle
            size={16}
            style={{ color: "#9ca3af", cursor: "pointer" }}
          />
        </Tooltip>
      </Flex>

      <Flex gap="md" wrap="wrap">
        <Select
          label="SAB Level 1"
          placeholder="Select SAB Level 1"
          data={sabLevel1Options}
          value={
            selected.sabLevel1 !== null ? String(selected.sabLevel1) : null
          }
          onChange={(val) =>
            setSelected({
              sabLevel1: val ? Number(val) : 0,
              sabLevel2: 0,
            })
          }
          searchable
          clearable={!!selected.sabLevel1}
          radius="md"
          style={{ flex: 1, minWidth: 200 }}
          styles={{
            input: {
              backgroundColor: "#1e293b",
              color: "white",
              fontSize: "0.875rem",
            },
          }}
        />

        <Select
          label="SAB Level 2"
          placeholder="Select SAB Level 2"
          data={sabLevel2Options}
          value={
            selected.sabLevel2 !== null ? String(selected.sabLevel2) : null
          }
          onChange={(val) =>
            setSelected({
              ...selected,
              sabLevel2: val ? Number(val) : 0,
            })
          }
          searchable
          clearable={!!selected.sabLevel2}
          disabled={!sabLevel2Options.length}
          radius="md"
          style={{ flex: 1, minWidth: 200 }}
          styles={{
            input: {
              backgroundColor: "#1e293b",
              color: "white",
              fontSize: "0.875rem",
            },
          }}
        />
      </Flex>
    </Stack>
  );
}
