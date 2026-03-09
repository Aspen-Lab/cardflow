"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Slide, renderInline } from "../lib/parser";
import { Theme, THEMES, ThemeKey } from "../lib/themes";

interface CardPreviewProps {
  slides: Slide[];
  theme: Theme;
  themeKey: ThemeKey;
  onThemeChange: (key: ThemeKey) => void;
  isDark: boolean;
  onDarkToggle: () => void;
}

export default function CardPreview({
  slides,
  theme: t,
  themeKey,
  onThemeChange,
  isDark,
  onDarkToggle,
}: CardPreviewProps) {
  const [current, setCurrent] = useState(0);
  const touchRef = useRef({ x: 0, y: 0 });
  const wheelCooldown = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (current >= slides.length) setCurrent(Math.max(0, slides.length - 1));
  }, [slides.length, current]);

  const go = useCallback(
    (dir: number) => {
      setCurrent((c) => Math.max(0, Math.min(slides.length - 1, c + dir)));
    },
    [slides.length]
  );

  // Keyboard nav
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") go(1);
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") go(-1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [go]);

  // Wheel nav
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handler = (e: WheelEvent) => {
      if (wheelCooldown.current) return;
      if (Math.abs(e.deltaY) > 30) {
        go(e.deltaY > 0 ? 1 : -1);
        wheelCooldown.current = true;
        setTimeout(() => (wheelCooldown.current = false), 450);
      }
    };
    el.addEventListener("wheel", handler, { passive: true });
    return () => el.removeEventListener("wheel", handler);
  }, [go]);

  if (slides.length === 0) {
    return (
      <div
        className="flex-1 flex items-center justify-center text-sm"
        style={{ color: "var(--app-text-dim)" }}
      >
        在左边编辑器写内容，用分页线分隔卡片
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="flex-1 flex items-center justify-center relative overflow-hidden"
      style={{ background: t.bg, transition: "background 0.5s ease" }}
      onTouchStart={(e) => {
        touchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touchRef.current.x;
        const dy = e.changedTouches[0].clientY - touchRef.current.y;
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}
    >
      {/* ── Reverse Controls (top-right) ── */}
      <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
        {/* Theme swatches */}
        {Object.entries(THEMES).map(([key, val]) => (
          <button
            key={key}
            onClick={() => onThemeChange(key as ThemeKey)}
            title={val.name}
            className="transition-all duration-200"
            style={{
              width: 20,
              height: 20,
              borderRadius: 6,
              background: val.bg,
              border: themeKey === key
                ? `2px solid ${val.accent}`
                : `2px solid rgba(255,255,255,0.15)`,
              transform: themeKey === key ? "scale(1.2)" : "scale(1)",
              boxShadow: themeKey === key ? `0 0 0 1px ${val.accent}44` : "none",
              overflow: "hidden",
              position: "relative",
            }}
          >
            <div
              className="absolute bottom-0 left-0 right-0"
              style={{ height: "40%", background: val.topBar }}
            />
          </button>
        ))}

        {/* Divider */}
        <div
          className="w-px h-4"
          style={{ background: "rgba(255,255,255,0.15)" }}
        />

        {/* Dark/light toggle */}
        <button
          onClick={onDarkToggle}
          title={isDark ? "亮色模式" : "暗色模式"}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-xs transition-all"
          style={{
            background: "rgba(0,0,0,0.25)",
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(255,255,255,0.12)",
            color: "rgba(255,255,255,0.7)",
          }}
        >
          {isDark ? "☀" : "☾"}
        </button>
      </div>

      {/* Cards */}
      {slides.map((slide, i) => {
        const diff = i - current;
        const abs = Math.abs(diff);
        if (abs > 3) return null;

        const x = diff * 70;
        const scale = abs === 0 ? 1 : 1 - abs * 0.07;
        const opacity = abs === 0 ? 1 : abs === 1 ? 0.25 : 0.08;

        return (
          <div
            key={i}
            className="absolute"
            style={{
              transition: "all 0.55s cubic-bezier(0.23,1,0.32,1)",
              transform: `translateX(${x}px) scale(${scale})`,
              opacity,
              zIndex: 10 - abs,
              pointerEvents: abs === 0 ? "auto" : "none",
            }}
          >
            <div
              className="relative overflow-hidden flex flex-col justify-center"
              style={{
                width: 380,
                minHeight: 520,
                background: t.cardBg,
                borderRadius: 20,
                padding: "36px",
                border: `1px solid ${t.border}`,
                boxShadow: t.cardShadow,
                color: t.textPrimary,
              }}
            >
              {/* Top accent bar */}
              <div
                className="absolute top-0 left-0 right-0"
                style={{ height: 3, background: t.topBar, opacity: 0.85 }}
              />
              <SlideContent slide={slide} theme={t} />
            </div>
          </div>
        );
      })}

      {/* Navigation */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 z-50">
        <NavBtn onClick={() => go(-1)} theme={t}>‹</NavBtn>
        <div className="flex gap-1.5">
          {slides.map((_, i) => (
            <div
              key={i}
              onClick={() => setCurrent(i)}
              className="cursor-pointer transition-all duration-300"
              style={{
                width: i === current ? 22 : 6,
                height: 6,
                borderRadius: i === current ? 3 : "50%",
                background: i === current ? t.accent : t.textDim,
              }}
            />
          ))}
        </div>
        <span
          className="text-[11px] tabular-nums min-w-[40px] text-center"
          style={{ color: t.textDim, letterSpacing: 1 }}
        >
          {current + 1}/{slides.length}
        </span>
        <NavBtn onClick={() => go(1)} theme={t}>›</NavBtn>
      </div>
    </div>
  );
}

function NavBtn({
  children,
  onClick,
  theme: t,
}: {
  children: React.ReactNode;
  onClick: () => void;
  theme: Theme;
}) {
  return (
    <button
      onClick={onClick}
      className="w-9 h-9 rounded-full flex items-center justify-center text-base transition-all"
      style={{
        border: `1px solid ${t.borderHover}`,
        background: "rgba(0,0,0,0.2)",
        backdropFilter: "blur(10px)",
        color: t.textSecondary,
      }}
    >
      {children}
    </button>
  );
}

// ─── Slide Content Renderer ───
function SlideContent({ slide, theme: t }: { slide: Slide; theme: Theme }) {
  if (slide.isCover) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 relative z-[1] text-center">
        <div
          className="absolute w-[260px] h-[260px] rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{
            background: `radial-gradient(circle, ${t.accentGlow} 0%, transparent 70%)`,
          }}
        />
        <div className="text-5xl mb-6 relative">▶ 📖</div>
        <h1
          className="relative text-[26px] font-black leading-relaxed"
          style={{ fontFamily: "var(--font-serif)", color: t.textPrimary }}
          dangerouslySetInnerHTML={{
            __html: renderInline(slide.title, t).replace(
              /(<strong[^>]*>)(.*?)(<\/strong>)/g,
              `<span style="color:${t.accent}">$2</span>`
            ),
          }}
        />
        {slide.subtitle && (
          <p
            className="text-[13px] mt-5 leading-loose relative"
            style={{ color: t.textSecondary }}
            dangerouslySetInnerHTML={{ __html: renderInline(slide.subtitle, t) }}
          />
        )}
        <div
          className="mt-7 px-5 py-1.5 rounded-full text-[11px] relative"
          style={{
            border: `1px solid ${t.accent}44`,
            color: t.accent,
            letterSpacing: 2,
          }}
        >
          CARDFLOW
        </div>
      </div>
    );
  }

  if (slide.isEnding) {
    const titleText =
      slide.title || slide.body.find((b) => b.type === "paragraph")?.text || "";
    return (
      <div className="flex flex-col items-center justify-center flex-1 text-center">
        {slide.sectionLabel && (
          <div
            className="text-[11px] mb-5"
            style={{ letterSpacing: 3, color: t.textDim }}
          >
            {slide.sectionLabel}
          </div>
        )}
        <div
          className="text-[28px] font-black leading-relaxed"
          style={{ fontFamily: "var(--font-serif)", color: t.textPrimary }}
          dangerouslySetInnerHTML={{
            __html: renderInline(titleText, t).replace(
              /(<strong[^>]*>)(.*?)(<\/strong>)/g,
              `<span style="color:${t.accent}">$2</span>`
            ),
          }}
        />
        <div
          className="w-10 h-0.5 my-6 mx-auto opacity-50"
          style={{ background: t.accent }}
        />
        {slide.body
          .filter((b) => b !== slide.body.find((x) => x.text === titleText))
          .map((b, i) => (
            <p
              key={i}
              className="text-sm text-center mb-2 leading-8"
              style={{ color: t.textSecondary }}
              dangerouslySetInnerHTML={{ __html: renderInline(b.text, t) }}
            />
          ))}
      </div>
    );
  }

  // Normal card
  const elements: React.ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (key: string) => {
    if (listBuffer.length === 0) return;
    elements.push(
      <div key={key} className="flex flex-col gap-2 my-4">
        {listBuffer.map((text, j) => (
          <div
            key={j}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm"
            style={{
              background: `${t.accent}08`,
              border: `1px solid ${t.border}`,
              color: t.textSecondary,
            }}
          >
            <span
              className="w-[7px] h-[7px] rounded-full flex-shrink-0 opacity-70"
              style={{ background: t.accent }}
            />
            <span dangerouslySetInnerHTML={{ __html: renderInline(text, t) }} />
          </div>
        ))}
      </div>
    );
    listBuffer = [];
  };

  slide.body.forEach((b, i) => {
    if (b.type === "listItem") {
      listBuffer.push(b.text);
    } else {
      flushList(`list-${i}`);
      if (b.type === "callout") {
        elements.push(
          <div
            key={i}
            className="my-4 py-4 px-5 rounded-r-xl"
            style={{
              borderLeft: `3px solid ${t.accent}`,
              background: t.accentGlow,
            }}
          >
            <p
              className="text-[15px] font-semibold leading-loose m-0"
              style={{ fontFamily: "var(--font-serif)", color: t.textPrimary }}
              dangerouslySetInnerHTML={{ __html: renderInline(b.text, t) }}
            />
          </div>
        );
      } else {
        elements.push(
          <p
            key={i}
            className="text-[14.5px] leading-8 mb-2 font-light"
            style={{ color: t.textSecondary }}
            dangerouslySetInnerHTML={{ __html: renderInline(b.text, t) }}
          />
        );
      }
    }
  });
  flushList("list-end");

  return (
    <div className="flex flex-col justify-center flex-1">
      {slide.sectionLabel && (
        <div
          className="text-[11px] font-medium mb-4"
          style={{ letterSpacing: 3, color: t.textDim }}
        >
          {slide.sectionLabel}
        </div>
      )}
      {slide.title && (
        <h2
          className="text-[21px] font-bold leading-relaxed mb-4"
          style={{ fontFamily: "var(--font-serif)", color: t.textPrimary }}
          dangerouslySetInnerHTML={{
            __html: renderInline(slide.title, t).replace(
              /(<strong[^>]*>)(.*?)(<\/strong>)/g,
              `<span style="color:${t.accent}">$2</span>`
            ),
          }}
        />
      )}
      {elements}
    </div>
  );
}
