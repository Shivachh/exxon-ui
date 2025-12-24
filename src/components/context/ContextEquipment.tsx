import { useEffect, useState } from "react";
import { MultiSelect, Tooltip, Stack, Text, Flex } from "@mantine/core";
import { HelpCircle } from "lucide-react";
import { fetchEquipmentClass } from "../../services/contextService";
import { HierarchicalOption } from "../../data/contexts";

interface Props {
  equipmentLevel1: string[];
  setEquipmentLevel1: (value: string[]) => void;
  equipmentLevel2: string[];
  setEquipmentLevel2: (value: string[]) => void;
}

export default function ContextEquipment({
  equipmentLevel1,
  setEquipmentLevel1,
  equipmentLevel2,
  setEquipmentLevel2,
}: Props) {
  const [tree, setTree] = useState<HierarchicalOption[]>([]);
  const [level1Options, setLevel1Options] = useState<
    { label: string; value: string }[]
  >([]);
  const [level2Options, setLevel2Options] = useState<
    { label: string; value: string }[]
  >([]);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchEquipmentClass();
        if (!Array.isArray(data)) {
          setTree([]);
          return;
        }
        setTree(data);

        const level1 = data
          .map((item) => ({
            label: item.name.replace(/equipment class|classes/gi, '').trim().toUpperCase(), 
            value: String(item.code),
          }))
          .sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: 'base' })); 

        setLevel1Options(level1);
      } catch (err) {
        console.error("Failed to fetch equipment class:", err);
        setTree([]);
        setLevel1Options([]);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!tree.length || equipmentLevel1.length === 0) {
      setLevel2Options([]);
      setEquipmentLevel2([]);
      return;
    }

    const allChildren = tree
      .filter((node) => equipmentLevel1.includes(String(node.code)))
      .flatMap((node) => node.children || []);

    const childOptions = allChildren
      .map((child) => ({
        label: child.name.replace(/equipment class|classes/gi, '').trim().toUpperCase(), 
        value: String(child.code),
      }))
      .sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: 'base' })); 

    setLevel2Options(childOptions);

    const validSelections = equipmentLevel2.filter((code) =>
      childOptions.some((opt) => opt.value === code)
    );
    setEquipmentLevel2(validSelections);
  }, [equipmentLevel1, tree]);

  return (
    <Stack gap="md">
      <Flex align="center" gap={6}>
        <Text size="sm" fw={600} c="white" tt="uppercase" >
          EQUIPMENT CLASS
        </Text>
        <Tooltip
          label="Classify your equipment selections using hierarchical ECC (Level 1) and ECL (Level 2) codes."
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

      <Stack gap={4}>
        <Text size="sm" fw={500} c="white" style={{ fontSize: 16 }}>
          Equipment Class – Level 1
        </Text>
        <MultiSelect
          data={level1Options}
          value={equipmentLevel1}
          onChange={setEquipmentLevel1}
          placeholder="Choose Equipment Level 1"
          searchable
          clearable
          radius="md"
          styles={{
            input: {
              backgroundColor: "#1e293b",
              color: "white",
              fontSize: "0.875rem", 
            },
            dropdown: {
              fontSize: 12, 
            },
          }}
        />
      </Stack>

      <Stack gap={4}>
        <Text size="sm" fw={500} c="white" style={{ fontSize: 16 }}>
          Equipment Class – Level 2
        </Text>
        <MultiSelect
          data={level2Options}
          value={equipmentLevel2}
          onChange={setEquipmentLevel2}
          disabled={!equipmentLevel1.length}
          placeholder={
            equipmentLevel1.length
              ? "Choose Equipment Level 2"
              : "Select Level 1 first"
          }
          searchable
          clearable
          radius="md"
          styles={{
            input: {
              backgroundColor: "#1e293b",
              color: "white",
              fontSize: "0.875rem", 
            },
            dropdown: {
              fontSize: 12, 
            },
          }}
        />
      </Stack>
    </Stack>
  );
}
