import { Block } from "@/types";
import { TextSpan } from "@/types";

const getEstimatedReadingTime = (text: string): number => {
  const wordsPerMinute = 150;
  const words = text.trim().split(/\s+/).length;
  return Math.ceil(words / wordsPerMinute);
};

const parseInline = (text: string): TextSpan[] => {
  const spans: TextSpan[] = [];

  let i = 0;
  while (i < text.length) {
    if (text.startsWith("[LINK|||", i)) {
      const end = text.indexOf("]", i);
      if (end !== -1) {
        const content = text.slice(i + 8, end);
        const parts = content.split("|||");
        if (parts.length === 2) {
          spans.push({
            text: parts[1],
            link: parts[0],
          });
          i = end + 1;
          continue;
        }
      }
    }

    if (text.startsWith("***", i)) {
      const end = text.indexOf("***", i + 3);
      if (end !== -1) {
        spans.push({
          text: text.slice(i + 3, end),
          bold: true,
          italic: true,
        });
        i = end + 3;
        continue;
      }
    }

    if (text.startsWith("**", i)) {
      const end = text.indexOf("**", i + 2);
      if (end !== -1) {
        spans.push({
          text: text.slice(i + 2, end),
          bold: true,
        });
        i = end + 2;
        continue;
      }
    }

    if (text.startsWith("*", i)) {
      const end = text.indexOf("*", i + 1);
      if (end !== -1) {
        spans.push({
          text: text.slice(i + 1, end),
          italic: true,
        });
        i = end + 1;
        continue;
      }
    }

    if(text.startsWith("`", i)) {
      const end = text.indexOf("`", i + 1);
      if (end !== -1) {
        spans.push({
          text: text.slice(i + 1, end),
          code: true,
        });
        i = end + 1;
        continue;
      }
    }
    
    if (text.startsWith("_", i)) {
      const end = text.indexOf("_", i + 1);
      if (end !== -1) {
        spans.push({
          text: text.slice(i + 1, end),
          underline: true,
        });
        i = end + 1;
        continue;
      }
    }

    let next = text.length;
    const nextLink = text.indexOf("[LINK|||", i + 1);
    const nextTriple = text.indexOf("***", i + 1);
    const nextBold = text.indexOf("**", i + 1);
    const nextItalic = text.indexOf("*", i + 1);
    const nextCode = text.indexOf("`", i + 1);
    const nextUnderline = text.indexOf("_", i + 1);

    if (nextLink !== -1) next = Math.min(next, nextLink);
    if (nextTriple !== -1) next = Math.min(next, nextTriple);
    if (nextBold !== -1) next = Math.min(next, nextBold);
    if (nextItalic !== -1) next = Math.min(next, nextItalic);
    if (nextCode !== -1) next = Math.min(next, nextCode);
    if (nextUnderline !== -1) next = Math.min(next, nextUnderline);

    if (next <= i) next = i + 1;

    spans.push({
      text: text.slice(i, next),
    });

    i = next;
  }

  return spans.filter((span) => span.text.length > 0);
};

const parser = (text: string, userId: number): Block[] => {
  const lines = text.split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (line.length === 0) {
      i++;
      continue;
    }

    if (line.startsWith("## ")) {
      blocks.push({
        type: "heading",
        children: parseInline(line.slice(3).trim()),
      });
      i++;
      continue;
    }

    if (line.startsWith("> ")) {
      let quoteText = line.slice(2).trim();
      if (quoteText.startsWith('"') && quoteText.endsWith('"') ||
          quoteText.startsWith("“") && quoteText.endsWith("”") ||
          quoteText.startsWith("‘") && quoteText.endsWith("’") ||
          quoteText.startsWith("'") && quoteText.endsWith("'")) {
        quoteText = quoteText.slice(1, -1).trim();
      }
      blocks.push({
        type: "pullquote",
        children: parseInline(quoteText),
      });
      i++;
      continue;
    }

    if (line.startsWith("- ")) {
      const items = line
        .slice(2)
        .split(" - ")
        .map((item) => parseInline(item.trim()));
      blocks.push({
        type: "list",
        ordered: false,
        items,
      });
      i++;
      continue;
    }

    if (line === "--" || line === "---") {
      blocks.push({
        type: "divider",
      });
      i++;
      continue;
    }

    if (line.startsWith("[IMAGE|||") && line.endsWith("]")) {
      const content = line.slice(9, -1);
      const parts = content.split("|||");
      const src = `https://cdn.jsdelivr.net/gh/PearlGrell/the-archive-cdn@main/images/users/${userId}/${parts[0]}.webp`;
      const caption = parts[1] || "";
      const alt = parts[2] || "";
      blocks.push({
        type: "image",
        src,
        alt,
        caption,
      });
      i++;
      continue;
    }
    
    if (line.startsWith("[LINK|||") && line.endsWith("]")) {
      const content = line.slice(8, -1);
      const parts = content.split("|||");
      const href = parts[0];
      const linkText = parts[1] || href;
      blocks.push({
        type: "link",
        href,
        children: parseInline(linkText),
      });
      i++;
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim().length > 0 &&
      !lines[i].trim().startsWith("## ") &&
      !lines[i].trim().startsWith("> ") &&
      !lines[i].trim().startsWith("- ") &&
      !lines[i].trim().startsWith('`') &&
      !lines[i].trim().startsWith("_") &&
      !(lines[i].trim() === "--" || lines[i].trim() === "---") &&
      !lines[i].trim().startsWith("[IMAGE|||") &&
      !lines[i].trim().startsWith("[LINK|||")
    ) {
      paragraphLines.push(lines[i].trim());
      i++;
    }

    if (paragraphLines.length > 0) {
      const isPoetry = paragraphLines.length >= 2 && 
        paragraphLines.some(l => l.length < 60) &&
        paragraphLines.every(l => l.length < 100);
      
      const joinedText = isPoetry 
        ? paragraphLines.join("\n")
        : paragraphLines.join(" ");

      blocks.push({
        type: "paragraph",
        children: parseInline(joinedText),
      });
    }
  }

  return blocks;
};

const deparseInline = (spans: TextSpan[]): string => {
  let text = "";
  spans.forEach((span) => {
    if (span.link) {
      text += `[LINK|||${span.link}|||${span.text}]`;
    } else if (span.bold && span.italic) {
      text += `***${span.text}***`;
    } else if (span.bold) {
      text += `**${span.text}**`;
    } else if (span.italic) {
      text += `*${span.text}*`;
    } 
    else if (span.underline) {
      text += `_${span.text}_`;
    } 
    else if (span.code) {
      text += `\`${span.text}\``;
    }
    else {
      text += span.text;
    }
  });
  return text;
};

const deparse = (blocks: Block[]): string => {
  const lines: string[] = [];
  
  blocks.forEach((block, index) => {
    switch (block.type) {
      case "heading":
        lines.push(`## ${deparseInline(block.children)}`);
        break;
      case "pullquote":
        lines.push(`> ${deparseInline(block.children)}`);
        break;
      case "list":
        lines.push(
          "- " +
          block.items.map((item: TextSpan[]) => deparseInline(item)).join(" - ")
        );
        break;
      case "divider":
        lines.push(`---`);
        break;
      case "image":
        lines.push(`[IMAGE|||${
          block.src.split("/").pop()?.split(".")[0]
        }|||${block.caption}|||${block.alt}]`);
        break;
      case "link":
        lines.push(`[LINK|||${block.href}|||${deparseInline(block.children)}]`);
        break;
      case "paragraph":
        lines.push(deparseInline(block.children));
        break;
    }
    
    if (index < blocks.length - 1) {
      lines.push('');
    }
  });

  return lines.join('\n').trim();
};

export default parser;
export { getEstimatedReadingTime, deparse };
