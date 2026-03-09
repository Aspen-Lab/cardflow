"use client";

import { useState, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import { parseEditorJSON, parseMarkdown, Slide } from "../lib/parser";
import { THEMES, ThemeKey } from "../lib/themes";
import { DEFAULT_MARKDOWN } from "../lib/defaultContent";
import CardPreview from "../components/CardPreview";

const Editor = dynamic(() => import("../components/Editor"), { ssr: false });

export default function Home() {
  const [slides, setSlides] = useState<Slide[]>(() =>
    parseMarkdown(DEFAULT_MARKDOWN)
  );
  const [themeKey, setThemeKey] = useState<ThemeKey>("midnight");
  const [showEditor, setShowEditor] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [isDark, setIsDark] = useState(true);

  // Apply dark class to <html>
  useEffect(() => {
    const html = document.documentElement;
    if (isDark) {
      html.classList.add("dark");
    } else {
      html.classList.remove("dark");
    }
  }, [isDark]);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const handleEditorUpdate = useCallback((json: any) => {
    setSlides(parseEditorJSON(json));
  }, []);

  const theme = THEMES[themeKey];

  return (
    <div
      className="h-screen w-screen flex flex-col overflow-hidden"
      style={{ background: "var(--app-bg)", color: "var(--app-text)" }}
    >
      {/* Header */}
      <header
        className="h-[52px] min-h-[52px] flex items-center justify-between px-5 z-50 backdrop-blur-xl"
        style={{
          background: "var(--app-header)",
          borderBottom: "1px solid var(--app-border)",
        }}
      >
        {/* Left: Logo */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold"
              style={{ background: theme.topBar, color: "#fff" }}
            >
              C
            </div>
            <span
              className="text-sm font-semibold tracking-wide"
              style={{ color: "var(--app-text)" }}
            >
              CardFlow
            </span>
          </div>
          <span
            className="text-[11px] hidden sm:inline"
            style={{ color: "var(--app-text-dim)" }}
          >
            小红书卡片生成器
          </span>
        </div>

        {/* Right: controls */}
        <div className="flex items-center gap-3">
          {/* Slide count */}
          <span
            className="text-[11px] tabular-nums hidden sm:inline"
            style={{ color: "var(--app-text-dim)" }}
          >
            {slides.length} 张
          </span>

          <div
            className="w-px h-4"
            style={{ background: "var(--app-border)" }}
          />

          {/* Editor toggle */}
          <button
            onClick={() => setShowEditor(!showEditor)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{
              background: showEditor ? "var(--app-active)" : "transparent",
              color: showEditor ? "var(--app-text)" : "var(--app-text-dim)",
              border: "1px solid var(--app-border)",
            }}
          >
            {showEditor ? "✏️ 编辑" : "✏️ 编辑"}
          </button>

          <div
            className="w-px h-4"
            style={{ background: "var(--app-border)" }}
          />

          {/* Dark / Light toggle */}
          <button
            onClick={() => setIsDark(!isDark)}
            title={isDark ? "切换到亮色模式" : "切换到暗色模式"}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all"
            style={{
              background: "var(--app-hover)",
              border: "1px solid var(--app-border)",
              color: "var(--app-text-secondary)",
            }}
          >
            {isDark ? "☀" : "☾"}
          </button>
        </div>
      </header>

      {/* Main */}
      <div className="flex-1 flex overflow-hidden">
        {showEditor && (
          <div
            className={`flex flex-col ${
              isMobile ? "w-full" : "w-[50%] min-w-[400px] max-w-[680px]"
            }`}
            style={{
              background: "var(--app-panel)",
              borderRight: "1px solid var(--app-border)",
            }}
          >
            {/* Hints bar */}
            <div
              className="px-4 py-2 flex items-center gap-4 text-[11px] overflow-x-auto flex-shrink-0"
              style={{
                borderBottom: "1px solid var(--app-border)",
                color: "var(--app-text-dim)",
              }}
            >
              {[
                ["H1", "封面"],
                ["H2", "标题"],
                ["分页", "新卡片"],
                ['""', "高亮"],
                ["•", "列表"],
              ].map(([code, label]) => (
                <span
                  key={code}
                  className="flex items-center gap-1.5 flex-shrink-0"
                >
                  <code
                    className="px-1.5 py-0.5 rounded font-mono text-[11px]"
                    style={{
                      background: "var(--app-code-bg)",
                      color: "var(--app-code-text)",
                    }}
                  >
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
          <CardPreview
            slides={slides}
            theme={theme}
            themeKey={themeKey}
            onThemeChange={setThemeKey}
            isDark={isDark}
            onDarkToggle={() => setIsDark(!isDark)}
          />
        )}
      </div>

      {/* Mobile bottom tab */}
      {isMobile && (
        <div
          className="h-12 flex items-center justify-center gap-2"
          style={{
            borderTop: "1px solid var(--app-border)",
            background: "var(--app-header)",
          }}
        >
          <button
            onClick={() => setShowEditor(true)}
            className="px-4 py-1.5 rounded-lg text-xs transition-all"
            style={{
              background: showEditor ? "var(--app-active)" : "transparent",
              color: showEditor ? "var(--app-text)" : "var(--app-text-dim)",
            }}
          >
            ✏️ 编辑
          </button>
          <button
            onClick={() => setShowEditor(false)}
            className="px-4 py-1.5 rounded-lg text-xs transition-all"
            style={{
              background: !showEditor ? "var(--app-active)" : "transparent",
              color: !showEditor ? "var(--app-text)" : "var(--app-text-dim)",
            }}
          >
            👁 预览
          </button>
        </div>
      )}
    </div>
  );
}
