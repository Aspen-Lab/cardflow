"use client";

import { THEMES, ThemeKey } from "../lib/themes";

interface ThemePickerProps {
  current: ThemeKey;
  onChange: (key: ThemeKey) => void;
}

export default function ThemePicker({ current, onChange }: ThemePickerProps) {
  return (
    <div className="flex items-center gap-1.5">
      {Object.entries(THEMES).map(([key, val]) => (
        <button
          key={key}
          onClick={() => onChange(key as ThemeKey)}
          title={val.name}
          className="w-7 h-7 rounded-lg relative overflow-hidden transition-all"
          style={{
            background: val.bg,
            border:
              current === key
                ? `2px solid ${val.accent}`
                : "2px solid rgba(255,255,255,0.08)",
            transform: current === key ? "scale(1.1)" : "scale(1)",
          }}
        >
          <div
            className="absolute bottom-0 left-0 right-0 h-2"
            style={{ background: val.topBar }}
          />
        </button>
      ))}
    </div>
  );
}
