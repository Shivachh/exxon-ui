import { ArrowRight } from "lucide-react";
import { Box, TextInput, Button, Flex } from "@mantine/core";

export default function ContextSearchBar() {
  return (
    <Box
      bg="white"
      p="md"
      style={{
        borderRadius: "0.75rem",
        borderTop: "4px solid #dc2626",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      }}
    >
      <Flex align="center" justify="space-between" gap="md">
        <TextInput
          placeholder="Search for your queries, questions, topics, etc."
          radius="md"
          styles={{
            input: {
              backgroundColor: "transparent",
              color: "#374151",
              fontSize: "0.875rem",
              padding: "0.5rem 0.75rem",
              "::placeholder": {
                color: "#6b7280",
              },
            },
          }}
          w="100%"
        />

        <Button
          variant="subtle"
          color="gray"
          rightSection={<ArrowRight size={18} />}
          style={{
            fontWeight: 500,
            color: "#374151",
          }}
          styles={{
            root: {
              display: "flex",
              alignItems: "center",
            },
            section: { marginLeft: 4 },
          }}
        >
          Search
        </Button>
      </Flex>
    </Box>
  );
}
