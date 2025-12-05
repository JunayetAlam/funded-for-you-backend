export function lexicalToHtml(contentString: string): string {
  try {
    const serializedState = JSON.parse(contentString);
    const root = serializedState.root;

    const processNode = (node: any): string => {
      if (!node) return "";

      if (node.type === "root") {
        return node.children.map(processNode).join("");
      }

      if (node.type === "paragraph") {
        const content = node.children?.map(processNode).join("") || "";
        return `<p>${content}</p>`;
      }

      if (node.type === "heading") {
        const content = node.children?.map(processNode).join("") || "";
        const tag = node.tag || "h1";
        return `<${tag}>${content}</${tag}>`;
      }

      if (node.type === "text") {
        let text = node.text || "";

        // Handle text formatting (bitwise flags)
        if (node.format & 1) text = `<strong>${text}</strong>`; // Bold
        if (node.format & 2) text = `<em>${text}</em>`; // Italic
        if (node.format & 4) text = `<s>${text}</s>`; // Strikethrough
        if (node.format & 8) text = `<u>${text}</u>`; // Underline
        if (node.format & 16) text = `<code>${text}</code>`; // Code

        return text;
      }

      // ADD THIS: Handle line breaks
      if (node.type === "linebreak") {
        return "<br>";
      }

      if (node.type === "list") {
        const content = node.children?.map(processNode).join("") || "";
        const tag = node.listType === "bullet" ? "ul" : "ol";
        return `<${tag}>${content}</${tag}>`;
      }

      if (node.type === "listitem") {
        const content = node.children?.map(processNode).join("") || "";
        return `<li>${content}</li>`;
      }

      if (node.type === "link") {
        const content = node.children?.map(processNode).join("") || "";
        return `<a href="${node.url}" target="${
          node.target || "_self"
        }">${content}</a>`;
      }

      if (node.type === "code") {
        const content = node.children?.map(processNode).join("") || "";
        return `<pre><code>${content}</code></pre>`;
      }

      // Add more node types as needed

      return "";
    };

    return processNode(root);
  } catch (error) {
    console.error("Failed to parse content:", error);
    return "<p>Error displaying content</p>";
  }
}
