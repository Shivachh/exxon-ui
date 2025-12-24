import { Tooltip, Flex, Text } from "@mantine/core";
import { HelpCircle } from "lucide-react";
import { ReactNode } from "react";

interface FieldWithTooltipProps {
  label: ReactNode; 
  tooltip: string;
}

export function FieldWithTooltip({ label, tooltip }: FieldWithTooltipProps) {
  return (
    <Flex align="center" gap={4}>
      <Text size="sm">{label}</Text>
      <Tooltip
        label={tooltip}
        withArrow
        position="top"
        multiline
        style={{ maxWidth: 220 }}
      >
        <HelpCircle size={16} style={{ color: "#9ca3af", cursor: "pointer" }} />
      </Tooltip>
    </Flex>
  );
}
