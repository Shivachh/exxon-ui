import { Box, Group, Stack, Text } from "@mantine/core";

type AssistantIntroCardProps = {
  imageSrc: string;
  message?: string;
};

export default function AssistantIntroCard({
  imageSrc,
  message = "Please enter known context information. This can be changed later and further refined with each chat session.",
}: AssistantIntroCardProps) {
  return (
    <Box
      mb="lg"
      p="md"
      style={{
        backgroundColor: "#0F172A",
        border: "1px solid rgba(100,116,139,0.3)",
        borderRadius: "8px",
        color: "white",
      }}
    >
      <Group align="center" gap="md">
        <Box
          style={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            overflow: "hidden",
            flexShrink: 0,
            boxShadow: "0 1px 4px rgba(0,0,0,0.4)",
          }}
        >
          <img
            src={imageSrc}
            alt="AI Assistant"
            width="64"
            height="64"
            style={{ objectFit: "cover", width: "100%", height: "100%" }}
          />
        </Box>

        <Stack gap={2}>
          <Text size="sm" fw={500}>
            <Text span style={{ color: "#38bdf8" }} fw={700}>
              Hi
            </Text>
            , I’m your{" "}
            <Text span fw={700}>
              CADET
            </Text>
            .
          </Text>
          <Text size="sm" fw={600}>
            {message}
          </Text>
        </Stack>
      </Group>
    </Box>
  );
}
