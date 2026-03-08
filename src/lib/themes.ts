export interface Theme {
  name: string;
  emoji: string;
  bg: string;
  cardBg: string;
  accent: string;
  accentGlow: string;
  highlight: string;
  blue: string;
  green: string;
  textPrimary: string;
  textSecondary: string;
  textDim: string;
  border: string;
  borderHover: string;
  cardShadow: string;
  topBar: string;
}

export const THEMES: Record<string, Theme> = {
  midnight: {
    name: "暗夜",
    emoji: "🌑",
    bg: "#0a0a0c",
    cardBg: "#141418",
    accent: "#FF6B4A",
    accentGlow: "rgba(255,107,74,0.12)",
    highlight: "#FFD666",
    blue: "#6BB8FF",
    green: "#7CE0A6",
    textPrimary: "#f0ede8",
    textSecondary: "#8a877f",
    textDim: "#5a584f",
    border: "rgba(255,255,255,0.04)",
    borderHover: "rgba(255,255,255,0.1)",
    cardShadow: "0 8px 40px rgba(0,0,0,0.4)",
    topBar: "linear-gradient(90deg, #FF6B4A, #FFD666)",
  },
  cream: {
    name: "奶油",
    emoji: "🍦",
    bg: "#F5F0E8",
    cardBg: "#FFFDF8",
    accent: "#D4542B",
    accentGlow: "rgba(212,84,43,0.08)",
    highlight: "#B8860B",
    blue: "#3A7CA5",
    green: "#4A8C6F",
    textPrimary: "#2C2418",
    textSecondary: "#7A7062",
    textDim: "#B0A898",
    border: "rgba(0,0,0,0.06)",
    borderHover: "rgba(0,0,0,0.12)",
    cardShadow: "0 4px 24px rgba(0,0,0,0.06)",
    topBar: "linear-gradient(90deg, #D4542B, #B8860B)",
  },
  ocean: {
    name: "深海",
    emoji: "🌊",
    bg: "#080E18",
    cardBg: "#0E1825",
    accent: "#4FC3F7",
    accentGlow: "rgba(79,195,247,0.1)",
    highlight: "#FFB74D",
    blue: "#4FC3F7",
    green: "#81C784",
    textPrimary: "#E0EAF4",
    textSecondary: "#7A90A8",
    textDim: "#4A5F78",
    border: "rgba(79,195,247,0.06)",
    borderHover: "rgba(79,195,247,0.15)",
    cardShadow: "0 8px 40px rgba(0,0,0,0.5)",
    topBar: "linear-gradient(90deg, #4FC3F7, #81C784)",
  },
  blush: {
    name: "蜜桃",
    emoji: "🍑",
    bg: "#FFF5F5",
    cardBg: "#FFFFFF",
    accent: "#E8456B",
    accentGlow: "rgba(232,69,107,0.08)",
    highlight: "#D4842B",
    blue: "#5B8DEF",
    green: "#50B87A",
    textPrimary: "#2D1F2F",
    textSecondary: "#8A7080",
    textDim: "#C4B0BA",
    border: "rgba(232,69,107,0.06)",
    borderHover: "rgba(232,69,107,0.15)",
    cardShadow: "0 4px 24px rgba(232,69,107,0.06)",
    topBar: "linear-gradient(90deg, #E8456B, #F7A072)",
  },
  forest: {
    name: "森林",
    emoji: "🌿",
    bg: "#0C120E",
    cardBg: "#141E18",
    accent: "#6BCB77",
    accentGlow: "rgba(107,203,119,0.1)",
    highlight: "#F0C040",
    blue: "#6BB8FF",
    green: "#6BCB77",
    textPrimary: "#E4EDE6",
    textSecondary: "#8AA090",
    textDim: "#506058",
    border: "rgba(107,203,119,0.06)",
    borderHover: "rgba(107,203,119,0.15)",
    cardShadow: "0 8px 40px rgba(0,0,0,0.4)",
    topBar: "linear-gradient(90deg, #6BCB77, #F0C040)",
  },
};

export type ThemeKey = keyof typeof THEMES;
