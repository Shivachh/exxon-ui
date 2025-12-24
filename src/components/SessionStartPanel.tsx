import {
  Box,
  Button,
  Image,
  Stack,
  Text,
  Title,
  rem,
  useMantineTheme,
  Paper,
  Anchor,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";

interface Props {
  onStartNew: () => void;
}

export default function SessionStartPanel({ onStartNew }: Props) {
  const theme = useMantineTheme();
  const isMobile = useMediaQuery(`(max-width: ${theme.breakpoints.sm})`);

  return (
    <Paper
      withBorder
      radius="md"
      bg="#161B22"
      p={isMobile ? "md" : "xl"}
      style={{
        border: "1px solid #2e2e32",
        boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
        color: "white",
        width: "100%",
        height: "100%",
      }}
    >
      <Stack gap="md" align="stretch">
        <Image
          src="/assets/ai-agent.jpg"
          alt="AI Assistant"
          radius="md"
          fit="cover"
          width="100%"
          style={{ maxWidth: 400 }}
        />

        <Box>
          <Title
            order={2}
            fz={isMobile ? rem(20) : rem(20)}
            fw={700}
            ta="left"
            mt="xs"
          >
            CADET
          </Title>

          <Text
            size={isMobile ? "xs" : "sm"}
            c="white"
            opacity={0.8}
            lh={1.5}
            ta="left"
            mt="xs"
          >
            MVP Release 1.0 – This system currently provides a chat interface
            for interacting with the published Global Practice (GP) library
            using context information provided by the user to improve the
            accuracy of system responses. <br />
            <br />
            The system administrators control what data sources are available in
            this application in alignment with the registered AI use case and
            completed IT risk assessments. If you want to use new data sources
            or add new capabilities to this application you should reach out to
            the primary contact for this application:{" "}
            <Anchor
              href="https://mysite.na.xom.com/Person.aspx?accountname=i:0%23.w%7cna%5ctwmckee&Source=https:%2f%2fishareteam5.na.xom.com%2fsites%2fCmpEnblCOE%2fAIRiskandCompliance%2f_layouts%2fuserdisp.aspx?Force%3D1%26ID%3D2122%26Source%3Dhttps%253A%252F%252Fishareteam5%252Ena%252Exom%252Ecom%252Fsites%252FCmpEnblCOE%252FAIRiskandCompliance%252FLists%252FNew%252520Registration%252520and%252520Assessment%252FAllItems%252Easpx%26AjaxDelta%3D1%26isStartPlt1%3D1746109394365&Title=Responsible%20AI"
              target="_blank"
              rel="noopener noreferrer"
              c="cyan"
              underline="always"
            >
              McKee, Wes
            </Anchor>
            .
          </Text>
        </Box>

        <Button
          onClick={onStartNew}
          color="red"
          size={isMobile ? "sm" : "md"}
          radius="md"
          variant="filled"
          leftSection={<span style={{ fontSize: rem(18) }}>🧠</span>}
          px="lg"
          mt="sm"
          style={{ alignSelf: "flex-start" }}
        >
          Start New Session
        </Button>
      </Stack>
    </Paper>
  );
}
