import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CardFlow — 小红书卡片生成器",
  description:
    "像 Notion 一样写内容，自动生成小红书风格的翻页卡片。支持多种主题、实时预览、移动端适配。",
  openGraph: {
    title: "CardFlow — 小红书卡片生成器",
    description: "像 Notion 一样写内容，自动生成小红书风格的翻页卡片",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
