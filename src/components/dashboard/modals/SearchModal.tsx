import { useEffect, useState } from "react";
import { Modal, TextInput, Text } from "@mantine/core";

interface SearchModalProps {
  opened: boolean;
  onClose: () => void;
}

export default function SearchModal({ opened, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!opened) {
      clearHighlights();
      setQuery("");
    }
  }, [opened]);

  const highlightMatches = (searchText: string) => {
    clearHighlights();
    if (!searchText) return;

    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: (node) => {
          const text = node.nodeValue || "";
          if (
            text.toLowerCase().includes(searchText.toLowerCase()) &&
            !node.parentElement?.closest("mark")
          ) {
            return NodeFilter.FILTER_ACCEPT;
          }
          return NodeFilter.FILTER_SKIP;
        },
      }
    );

    const regex = new RegExp(`(${searchText})`, "gi");

    while (walker.nextNode()) {
      const textNode = walker.currentNode as Text;
      const parent = textNode.parentNode;
      if (!parent) continue;

      const original = textNode.nodeValue || "";
      const parts = original.split(regex);
      if (parts.length <= 1) continue;

      const fragment = document.createDocumentFragment();

      parts.forEach((part) => {
        if (part.toLowerCase() === searchText.toLowerCase()) {
          const mark = document.createElement("mark");
          mark.style.backgroundColor = "yellow";
          mark.style.color = "black";
          mark.textContent = part;
          fragment.appendChild(mark);
        } else {
          fragment.appendChild(document.createTextNode(part));
        }
      });

      parent.replaceChild(fragment, textNode);
    }

    const firstMatch = document.querySelector("mark");
    if (firstMatch) {
      firstMatch.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const clearHighlights = () => {
    const marks = document.querySelectorAll("mark");
    marks.forEach((mark) => {
      const parent = mark.parentNode;
      if (!parent) return;
      const textNode = document.createTextNode(mark.textContent || "");
      parent.replaceChild(textNode, mark);
      parent.normalize();
    });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.currentTarget.value;
    setQuery(text);
    setTimeout(() => {
      highlightMatches(text);
    }, 150);
  };

  return (
    <Modal opened={opened} onClose={onClose} title="Search on Page" centered>
      <TextInput
        placeholder="Type text to find on page..."
        value={query}
        onChange={handleSearchChange}
        variant="filled"
        radius="md"
        autoFocus
      />
      <Text size="xs" mt="sm" opacity={0.5}>
        Highlights all matching visible text on the current page.
      </Text>
    </Modal>
  );
}
