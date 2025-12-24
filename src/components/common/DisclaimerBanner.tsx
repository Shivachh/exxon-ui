import { useEffect, useState } from "react";
import { Alert, Text, ActionIcon, Anchor, Group } from "@mantine/core";
import { Link } from "react-router-dom";
import { Info, X } from "lucide-react";

interface DisclaimerBannerProps {
  forceShow?: boolean;
}

export default function DisclaimerBanner({ forceShow }: DisclaimerBannerProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const hidden = localStorage.getItem("disclaimerHidden");
    if (hidden && !forceShow) {
      setVisible(false);
    }
  }, [forceShow]);

  const handleDismiss = () => {
    setVisible(false);
    localStorage.setItem("disclaimerHidden", "true");
  };

  if (!visible) return null;

  return (
    <Alert
      icon={<Info size={16} />}
      color="blue"
      radius="md"
      variant="light"
      mb="sm"
    >
      <Group justify="space-between" align="flex-start" gap="sm" wrap="nowrap">
        <Text size="sm">
          Responses contain AI-generated content based on periodically synced
          data. Refer to the{" "}
          <Anchor component={Link} to="/terms" underline="always">
            Terms of Use
          </Anchor>{" "}
          for more information.
        </Text>
        <ActionIcon
          variant="subtle"
          color="gray"
          size="sm"
          onClick={handleDismiss}
          aria-label="Dismiss disclaimer"
        >
          <X size={14} />
        </ActionIcon>
      </Group>
    </Alert>
  );
}
