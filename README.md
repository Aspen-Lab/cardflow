# CardFlow 📱

像 Notion 一样写内容，自动生成小红书风格的翻页卡片。

## Features

- **Notion-like Editor** — 富文本编辑器，支持标题、加粗、引用、列表等
- **实时预览** — 编辑即刻生成卡片，所见即所得
- **5 套主题** — 暗夜 / 奶油 / 深海 / 蜜桃 / 森林
- **翻页交互** — 滑动、键盘、滚轮翻页
- **移动端适配** — 编辑和预览模式切换

## 使用方式

用分隔线（工具栏「分页」按钮）分隔每张卡片：

- `H1` → 封面标题（第一张卡片自动识别为封面）
- `H2` → 卡片标题（格式 `01 · 标题` 自动识别为小节标签）
- `引用` → 高亮框
- `列表` → 列表项
- `加粗` → 强调文字
- 最后一张卡片自动识别为总结/结尾

## Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/cardflow)

```bash
npm install
npm run dev
```

## Tech Stack

- Next.js 14 + TypeScript
- TipTap (rich text editor)
- Tailwind CSS

## License

MIT
