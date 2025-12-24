import {
  TextInput,
  Stack,
  Text,
  Title,
  SimpleGrid,
  Select,
  Flex,
  Tooltip,
} from "@mantine/core";
import { FieldWithTooltip } from "../common/FieldWithTooltip";
import { HelpCircle } from "lucide-react";

interface Props {
  projectName: string;
  location: string;
  projectType: string;
  emcapsStage: string | null;
  setProjectName: (val: string) => void;
  setLocation: (val: string) => void;
  setProjectType: (val: string) => void;
  setEmcapsStage: (val: string | null) => void;
  error?: string;
}

const PROJECT_TYPES = [
  { label: "BROWNFIELD", value: "Brownfield" },
  { label: "GREENFIELD", value: "Greenfield" },
];

const EMCAPS_STAGES = [
  { label: "STAGE 1", value: "1" },
  { label: "STAGE 2", value: "2" },
  { label: "STAGE 3", value: "3" },
  { label: "STAGE 4", value: "4" },
  { label: "STAGE 5", value: "5" },
];

export default function ContextGeneralInfo({
  projectName,
  setProjectName,
  location,
  setLocation,
  projectType,
  setProjectType,
  emcapsStage,
  setEmcapsStage,
  error,
}: Props) {
  return (
    <Stack gap="sm">
      <Title order={6} c="sky.4" tt="uppercase" mb="xs">
        General Info
      </Title>

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
        <Stack gap={4}>
          <FieldWithTooltip
            label={
              <>
                Chat Name{" "}
                <Text span c="red.4">
                  *
                </Text>
              </>
            }
            tooltip="Provide a clear name for your chat session or project."
          />
          <TextInput
            value={projectName}
            onChange={(e) => setProjectName(e.currentTarget.value)}
            radius="md"
            styles={{
              input: { backgroundColor: "#1e293b", color: "white" },
            }}
            error={error}
          />
        </Stack>

        <Stack gap={4}>
          <FieldWithTooltip
            label="Location"
            tooltip="Specify the geographical location relevant to this project."
          />
          <TextInput
            value={location}
            onChange={(e) => setLocation(e.currentTarget.value)}
            radius="md"
            styles={{
              input: { backgroundColor: "#1e293b", color: "white" },
            }}
          />
        </Stack>

        <Stack gap={4}>
          <Flex align="center" gap={4}>
            <Text size="sm" fw={500} c="white">
              Project Type
            </Text>
            <Tooltip
              label="Select whether your project is Brownfield or Greenfield."
              withArrow
              multiline
              style={{ maxWidth: 240 }}
            >
              <HelpCircle
                size={14}
                style={{ color: "#9ca3af", cursor: "pointer" }}
              />
            </Tooltip>
          </Flex>
          <Select
            data={PROJECT_TYPES.slice().sort((a, b) =>
              a.label.localeCompare(b.label)
            )}
            value={projectType}
            onChange={(val) => setProjectType(val || "")}
            placeholder="Select Type"
            radius="md"
            searchable
            clearable
            styles={{
              input: { backgroundColor: "#1e293b", color: "white" },
            }}
          />
        </Stack>

        <Stack gap={4}>
          <Flex align="center" gap={4}>
            <Text size="sm" fw={500} c="white">
              EMCAPS Stage
            </Text>
            <Tooltip
              label="Select the EMCAPS stage relevant to your project lifecycle."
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
            data={EMCAPS_STAGES.slice().sort(
              (a, b) => Number(a.value) - Number(b.value)
            )}
            value={emcapsStage}
            onChange={(val) => setEmcapsStage(val || null)}
            placeholder="Select Stage"
            radius="md"
            searchable
            clearable
            styles={{
              input: { backgroundColor: "#1e293b", color: "white" },
            }}
          />
        </Stack>
      </SimpleGrid>
    </Stack>
  );
}
