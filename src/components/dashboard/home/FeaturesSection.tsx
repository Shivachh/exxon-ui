import { Box, Text, SimpleGrid } from "@mantine/core";

interface FeaturesSectionProps {
  isMobile: boolean;
}

export default function FeaturesSection({ isMobile }: FeaturesSectionProps) {
  return (
    <Box
      mt={isMobile ? "2rem" : "2.4rem"}
      mb={isMobile ? "4rem" : "5rem"}
      style={{
        width: "100%",
        backgroundColor: "transparent",
        textAlign: "center",
        padding: isMobile ? "0 1rem" : "0 2.5rem",
      }}
    >
      <SimpleGrid
        cols={isMobile ? 1 : 3}
        spacing={isMobile ? "lg" : "xl"}
        style={{
          width: "100%",
          maxWidth: isMobile ? "100%" : "1400px", // ✅ fills big screens but stays balanced on laptop
          margin: "0 auto",
        }}
      >
        <Feature
          title="AI That Enhances, Not Replaces"
          text="Access technical data instantly, streamline tasks, and enhance expert judgment—CADET supports your decisions, not replaces them."
        />
        <Feature
          title="Instant Access to Standards"
          text="Skip the manual digging and get straight to the standards you need—Design Practices, Cost Engineering Manuals, and more."
        />
        <Feature
          title="Smart Technical Guidance"
          text="CADET helps you find answers from the right technical guides instantly, so you can stay focused on solving problems."
        />
      </SimpleGrid>
    </Box>
  );
}

function Feature({ title, text }: { title: string; text: string }) {
  return (
    <Box style={{ maxWidth: 420, margin: "0 auto" }}>
      <Text
        style={{
          fontWeight: 600,
          fontSize: "1rem",
          marginBottom: "0.4rem",
          color: "white",
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          fontSize: "0.9rem",
          color: "#A0A0A0",
          lineHeight: 1.6,
        }}
      >
        {text}
      </Text>
    </Box>
  );
}
