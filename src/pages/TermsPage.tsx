import {
  Container,
  ScrollArea,
  Stack,
  Text,
  Title,
  Button,
} from "@mantine/core";
import { useNavigate } from "react-router-dom";
import TermsContent from "../components/common/TermsContent";

export default function TermsPage() {
  const navigate = useNavigate();

  return (
    <Container size="sm" py="lg">
      <Stack gap="md">
        <Button variant="subtle" size="xs" onClick={() => navigate(-1)}>
          ← Back
        </Button>
        <Title order={2}>Terms of Use</Title>
        <ScrollArea style={{ maxHeight: "70vh" }}>
          <Stack gap="md">
            <TermsContent />
            <Text fw={500}>
              By using CADET, you confirm that you have read, understood, and
              agreed to these terms.
            </Text>
          </Stack>
        </ScrollArea>
      </Stack>
    </Container>
  );
}
