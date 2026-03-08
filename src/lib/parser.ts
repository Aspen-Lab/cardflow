import { Theme } from "./themes";

export interface SlideBlock {
  type: "paragraph" | "callout" | "listItem" | "keyword";
  text: string;
}

export interface Slide {
  title: string;
  sectionLabel: string;
  body: SlideBlock[];
  isCover: boolean;
  isEnding: boolean;
  subtitle: string;
}

// Convert TipTap JSON content to slides
export function parseEditorJSON(json: any): Slide[] {
  if (!json?.content) return [];

  const nodes = json.content;
  const groups: any[][] = [];
  let current: any[] = [];

  for (const node of nodes) {
    if (node.type === "horizontalRule") {
      if (current.length > 0) {
        groups.push(current);
        current = [];
      }
    } else {
      current.push(node);
    }
  }
  if (current.length > 0) groups.push(current);

  return groups.map((group, idx) => {
    let title = "";
    let sectionLabel = "";
    let subtitle = "";
    let isCover = false;
    const body: SlideBlock[] = [];

    for (const node of group) {
      if (node.type === "heading") {
        const text = extractText(node);
        if (node.attrs?.level === 1) {
          title = text;
          if (idx === 0) isCover = true;
        } else if (node.attrs?.level === 2) {
          // Check if it's a section label like "01 · 现象"
          const secMatch = text.match(/^(\d+\s*[·.·]\s*.+)$/);
          if (secMatch) {
            sectionLabel = secMatch[1];
          } else {
            title = text;
          }
        } else if (node.attrs?.level === 3) {
          // h3 can be a sub-title or section label
          sectionLabel = text;
        }
      } else if (node.type === "blockquote") {
        const text = extractText(node);
        body.push({ type: "callout", text });
      } else if (node.type === "bulletList") {
        for (const item of node.content || []) {
          const text = extractText(item);
          body.push({ type: "listItem", text });
        }
      } else if (node.type === "paragraph") {
        const text = extractText(node);
        if (!text.trim()) continue;
        if (isCover && !subtitle && title && body.length === 0) {
          subtitle = text;
        } else {
          body.push({ type: "paragraph", text });
        }
      }
    }

    const isEnding = !isCover && idx === groups.length - 1 && !sectionLabel;

    return { title, sectionLabel, body, isCover, isEnding, subtitle };
  });
}

// Extract text with inline marks from TipTap node
function extractText(node: any): string {
  if (node.type === "text") {
    let text = node.text || "";
    if (node.marks) {
      for (const mark of node.marks) {
        if (mark.type === "bold") text = `**${text}**`;
        if (mark.type === "italic") text = `*${text}*`;
      }
    }
    return text;
  }
  if (node.content) {
    return node.content.map(extractText).join("");
  }
  return "";
}

// Also support parsing raw markdown for import
export function parseMarkdown(raw: string): Slide[] {
  const slides = raw.split(/^---$/m).map(s => s.trim()).filter(Boolean);
  return slides.map((slide, idx) => {
    const lines = slide.split("\n").filter(l => l.trim());
    let title = "", sectionLabel = "", subtitle = "";
    const body: SlideBlock[] = [];
    let isCover = false;

    for (const line of lines) {
      const t = line.trim();
      if (t.startsWith("# ") && !t.startsWith("## ")) {
        title = t.replace(/^# /, "");
        if (idx === 0) isCover = true;
      } else if (t.startsWith("## ")) {
        const match = t.replace(/^## /, "");
        const secMatch = match.match(/^(\d+\s*[·.]\s*.+?)$/);
        if (secMatch) {
          sectionLabel = secMatch[1].replace(/\*\*/g, "");
        } else {
          title = match;
        }
      } else if (t.startsWith("> ")) {
        body.push({ type: "callout", text: t.replace(/^>\s*/, "") });
      } else if (t.startsWith("- ")) {
        body.push({ type: "listItem", text: t.replace(/^-\s*/, "") });
      } else {
        if (isCover && !subtitle && title && body.length === 0) {
          subtitle = t;
        } else {
          body.push({ type: "paragraph", text: t });
        }
      }
    }

    const isEnding = !sectionLabel && idx === slides.length - 1 && !isCover;
    return { title, sectionLabel, body, isCover, isEnding, subtitle };
  });
}

// Render inline markdown marks to HTML
export function renderInline(text: string, theme: Theme): string {
  let result = text;
  result = result.replace(
    /\*\*(.+?)\*\*/g,
    (_, m) => `<strong style="color:${theme.textPrimary};font-weight:600">${m}</strong>`
  );
  result = result.replace(/\*(.+?)\*/g, (_, m) => `<em>${m}</em>`);
  return result;
}
