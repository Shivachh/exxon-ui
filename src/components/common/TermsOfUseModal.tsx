import { Modal, Button, ScrollArea, Stack, Text } from "@mantine/core";
import TermsContent from "./TermsContent";

interface TermsOfUseModalProps {
  opened: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export default function TermsOfUseModal({
  opened,
  onAccept,
  onDecline,
}: TermsOfUseModalProps) {
  return (
    <Modal
      opened={opened}
      onClose={() => {}}
      withCloseButton={false}
      centered
      size="lg"
      overlayProps={{ blur: 3 }}
    >
      <ScrollArea h="60vh">
        {" "}
        <Stack gap="md">
          <Text fw={700} size="lg">
            Terms of Use
          </Text>

          <TermsContent />

          <Text fw={500}>
            By clicking Accept, you confirm that you have read, understood, and
            agreed to these terms.
          </Text>
        </Stack>
      </ScrollArea>

      <Stack mt="md" gap="sm">
        <Button fullWidth onClick={onAccept}>
          Accept
        </Button>
        <Button fullWidth variant="outline" color="red" onClick={onDecline}>
          Decline
        </Button>
      </Stack>
    </Modal>
  );
}
