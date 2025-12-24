import { Drawer, Text, Title } from "@mantine/core";

interface HelpDrawerProps {
  opened: boolean;
  onClose: () => void;
}

export default function HelpDrawer({ opened, onClose }: HelpDrawerProps) {
  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      title={<Title order={4}>Help & Support</Title>}
      position="right"
      padding="md"
    >
      <Text size="sm">
        Need assistance? Here you’ll find FAQs, quick guides, and support
        contact info. For technical issues, reach out to support@emassist.io.
      </Text>
    </Drawer>
  );
}
