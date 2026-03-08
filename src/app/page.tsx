"use client";

import { useState, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import { parseEditorJSON, parseMarkdown, Slide } from "../lib/parser";
import { THEMES, ThemeKey } from "../lib/themes";
import { DEFAULT_MARKDOWN } from "../lib/defaultContent";
import CardPreview from "../components/CardPreview";
import ThemePicker from "../components/ThemePicker";

const Editor = dynamic(() => import("../components/Editor"), { ssr: false });

export default function Home() {
  const [slides, setSlides] = useState<Slide[]>(() =>
    parseMarkdown(DEFAULT_MARKDOWN)
  );
  const [themeKey, setThemeKey] = useState<ThemeKey>("midnight");
  const [showEditor, setShowEditor] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const handleEditorUpdate = useCallback((json: any) => {
    const parsed = parseEditorJSON(json);
    setSlides(parsed);
  }, []);

  const theme = THEMES[themeKey];

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#0a0a0c] text-[#e8e4dc]">
      {/* Header */}
      <header className="h-[52px] min-h-[52px] flex items-center justify-between px-5 border-b border-white/[0.04] bg-black/30 backdrop-blur-xl z-50">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold"
              style={{ background: theme.topBar, color: "#fff" }}
            >
              C
            </div>
            <span className="text-sm font-semibold tracking-wide">CardFlow</span>
          </div>
          <span className="text-[11px] text-[#555] hidden sm:inline">
            小红书风格卡片生成器
          </span>
        </div>

        <div className="flex items-center gap-4">
          <ThemePicker current={themeKey} onChange={setThemeKey} />
          <div className="w-px h-5 bg-white/[0.06]" />
          <button
            onClick={() => setShowEditor(!showEditor)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              showEditor ? "bg-white/[0.1] text-white" : "text-[#666] hover:text-[#aaa]"
            }`}
          >
            {showEditor ? "✏️ 编辑中" : "👁 仅预览"}
          </button>
          <span className="text-[11px] text-[#444] tabular-nums hidden sm:inline">
            {slides.length} 张卡片
          </span>
        </div>
      </header>

      {/* Main */}
      <div className="flex-1 flex overflow-hidden">
        {showEditor && (
          <div
            className={`flex flex-col border-r border-white/[0.04] bg-[#0d0d10] ${
              isMobile ? "w-full" : "w-[50%] min-w-[400px] max-w-[680px]"
            }`}
          >
            <div className="px-4 py-2 border-b border-white/[0.03] bg-white/[0.01] flex items-center gap-4 text-[11px] text-[#444] overflow-x-auto flex-shrink-0">
              {[
                ["H1", "封面"],
                ["H2", "标题"],
                ["分页", "新卡片"],
                ['""', "高亮"],
                ["•", "列表"],
              ].map(([code, label]) => (
                <span key={code} className="flex items-center gap-1.5 flex-shrink-0">
                  <code className="px-1.5 py-0.5 rounded bg-white/[0.04] text-[#666] font-mono text-[11px]">
                    {code}
                  </code>
                  {label}
                </span>
              ))}
            </div>
            <div className="flex-1 overflow-hidden">
              <Editor initialContent={DEFAULT_MARKDOWN} onUpdate={handleEditorUpdate} />
            </div>
          </div>
        )}

        {(!isMobile || !showEditor) && (
          <CardPreview slides={slides} theme={theme} />
        )}
      </div>

      {isMobile && (
        <div className="h-12 flex items-center justify-center gap-2 border-t border-white/[0.04] bg-black/40">
          <button
            onClick={() => setShowEditor(true)}
            className={`px-4 py-1.5 rounded-lg text-xs ${
              showEditor ? "bg-white/[0.1] text-white" : "text-[#666]"
            }`}
          >
            ✏️ 编辑
          </button>
          <button
            onClick={() => setShowEditor(false)}
            className={`px-4 py-1.5 rounded-lg text-xs ${
              !showEditor ? "bg-white/[0.1] text-white" : "text-[#666]"
            }`}
          >
            👁 预览
          </button>
        </div>
      )}
    </div>
  );
}
