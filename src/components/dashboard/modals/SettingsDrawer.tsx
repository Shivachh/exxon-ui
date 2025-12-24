import { Drawer, Title, Switch, Stack } from "@mantine/core";

interface SettingsDrawerProps {
  opened: boolean;
  onClose: () => void;
}

export default function SettingsDrawer({ opened, onClose }: SettingsDrawerProps) {
  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      title={<Title order={4}>Settings</Title>}
      position="right"
      padding="md"
    >
      <Stack>
        <Switch label="Dark Mode" checked disabled />
      </Stack>
    </Drawer>
  );
}
