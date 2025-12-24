import { useState } from "react";
import {
  Box,
  Button,
  Flex,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";

export default function ChatInterfacePage() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Welcome to CADET! How can I assist you today?",
    },
    { role: "user", text: "How do I model a gas plant?" },
    {
      role: "assistant",
      text: "To model a gas plant, you'll want to consider feed composition, operating conditions...",
    },
  ]);

  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;

    setMessages([...messages, { role: "user", text: input }]);
    setInput("");
  };

  return (
    <Box
      px="md"
      py="lg"
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        color: "white",
      }}
    >
      <Title order={2} mb="lg">
        Engineering Co-Pilot
      </Title>

      <ScrollArea
        offsetScrollbars
        type="auto"
        style={{
          flex: 1,
          maxHeight: "60vh",
          backgroundColor: "#161B22",
          borderRadius: "1rem",
          padding: "1.5rem",
          marginBottom: "1.5rem",
          boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
        }}
      >
        <Stack gap="sm">
          {messages.map((msg, index) => (
            <Box
              key={index}
              p="sm"
              style={{
                alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                backgroundColor:
                  msg.role === "user" ? "#2563eb" : "rgba(255,255,255,0.1)",
                borderRadius: "0.5rem",
                maxWidth: "80%",
                color: msg.role === "user" ? "#fff" : "#e0e0e0",
              }}
            >
              <Text size="sm">{msg.text || "—"}</Text>
            </Box>
          ))}
        </Stack>
      </ScrollArea>

      <Flex gap="sm" align="center">
        <TextInput
          placeholder="Type your question..."
          value={input}
          onChange={(e) => setInput(e.currentTarget.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          radius="md"
          size="sm"
          styles={{
            input: {
              backgroundColor: "#0D1117",
              color: "white",
              borderColor: "rgba(255,255,255,0.1)",
            },
          }}
          style={{ flex: 1 }}
        />
        <Button onClick={handleSend} color="red" radius="md" size="sm">
          Send
        </Button>
      </Flex>
    </Box>
  );
}
