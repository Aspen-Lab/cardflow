"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";

interface EditorProps {
  initialContent: string;
  onUpdate: (json: any) => void;
}

export default function Editor({ initialContent, onUpdate }: EditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        horizontalRule: {},
        blockquote: {},
        bulletList: {},
        bold: {},
        italic: {},
      }),
      Placeholder.configure({
        placeholder: "开始写你的内容…用 --- 分隔每张卡片",
      }),
    ],
    content: markdownToHTML(initialContent),
    editorProps: {
      attributes: { class: "tiptap-editor" },
    },
    onUpdate: ({ editor }) => {
      onUpdate(editor.getJSON());
    },
  });

  if (!editor) return null;

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div
        className="flex items-center gap-1 px-4 py-2 flex-shrink-0"
        style={{ borderBottom: "1px solid var(--app-border)" }}
      >
        <ToolbarBtn
          active={editor.isActive("heading", { level: 1 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          title="封面标题 (H1)"
        >
          H1
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          title="小节标题 (H2)"
        >
          H2
        </ToolbarBtn>
        <Divider />
        <ToolbarBtn
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
          title="加粗"
        >
          <span className="font-bold">B</span>
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          title="斜体"
        >
          <span className="italic">I</span>
        </ToolbarBtn>
        <Divider />
        <ToolbarBtn
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          title="引用高亮"
        >
          &ldquo;&rdquo;
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          title="列表"
        >
          • ─
        </ToolbarBtn>
        <Divider />
        <ToolbarBtn
          active={false}
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          title="分页线 (新卡片)"
          accent
        >
          ── 分页 ──
        </ToolbarBtn>
      </div>

      {/* Editor content */}
      <div className="flex-1 overflow-y-auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

function Divider() {
  return (
    <div
      className="w-px h-4 mx-1 flex-shrink-0"
      style={{ background: "var(--app-border)" }}
    />
  );
}

function ToolbarBtn({
  children,
  active,
  onClick,
  title,
  accent,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
  title: string;
  accent?: boolean;
}) {
  const base = "px-2.5 py-1 rounded-md text-xs font-medium transition-all";

  if (accent) {
    return (
      <button
        onClick={onClick}
        title={title}
        className={base}
        style={{
          background: "var(--app-hover)",
          color: "var(--app-text-secondary)",
          border: "1px solid var(--app-border)",
        }}
      >
        {children}
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      title={title}
      className={base}
      style={{
        background: active ? "var(--app-active)" : "transparent",
        color: active ? "var(--app-text)" : "var(--app-text-dim)",
        border: `1px solid ${active ? "var(--app-border-hover)" : "transparent"}`,
      }}
    >
      {children}
    </button>
  );
}

// Simple markdown to HTML converter for initial content
function markdownToHTML(md: string): string {
  const lines = md.split("\n");
  let html = "";
  let inList = false;

  for (const line of lines) {
    const t = line.trim();

    if (t === "---") {
      if (inList) { html += "</ul>"; inList = false; }
      html += "<hr />";
      continue;
    }

    if (t.startsWith("# ") && !t.startsWith("## ")) {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<h1>${inlineMarks(t.slice(2))}</h1>`;
    } else if (t.startsWith("## ")) {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<h2>${inlineMarks(t.slice(3))}</h2>`;
    } else if (t.startsWith("### ")) {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<h3>${inlineMarks(t.slice(4))}</h3>`;
    } else if (t.startsWith("> ")) {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<blockquote><p>${inlineMarks(t.slice(2))}</p></blockquote>`;
    } else if (t.startsWith("- ")) {
      if (!inList) { html += "<ul>"; inList = true; }
      html += `<li><p>${inlineMarks(t.slice(2))}</p></li>`;
    } else if (t === "") {
      if (inList) { html += "</ul>"; inList = false; }
    } else {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<p>${inlineMarks(t)}</p>`;
    }
  }

  if (inList) html += "</ul>";
  return html;
}

function inlineMarks(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>");
}
