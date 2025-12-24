import { visit } from "unist-util-visit";
import type { Root } from "hast";

export default function remarkCitations() {
  return (tree: Root) => {
    visit(tree, "text", (node: any) => {
      if (typeof node.value === "string" && /\[\d+\]/.test(node.value)) {
        node.type = "html";
        node.value = node.value.replace(
          /\[(\d+)\]/g,
          (_match: string, num: string) =>
            `<span class="inline-citation" data-cite="${num}">[${num}]</span>`
        );
      }
    });
  };
}
