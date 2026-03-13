# Markdown Viewer Memories

Last updated: 2026-03-14

## Overview

This project is a web-based Markdown viewer/editor built with React + TypeScript + Vite.

Current product shape:
- Left panel: Markdown input editor
- Right panel: live Markdown preview
- Desktop split view with draggable resize handle
- Independent scrolling for input and preview panels
- Drag-and-drop Markdown file loading from both input and preview panels

## Core Capabilities

### Markdown Rendering
- GFM rendering via `react-markdown` + `remark-gfm`
- Math rendering via `remark-math` + `rehype-katex`
- Raw HTML rendering via `rehype-raw`
- YAML frontmatter extraction and rendering as a metadata table above the main body
- Plain fenced code blocks rendered as styled code cards
- Single line breaks in normal Markdown prose are preserved in preview using CSS `white-space: pre-line`
- Plain hex color strings like `#000000` render with an inline color swatch in normal markdown prose
- Frontmatter metadata values also render inline color swatches for plain hex color strings

### Diagram Rendering
- `mermaid` fenced blocks render through the Mermaid runtime
- `dlgraph` and `dot` fenced blocks render through Graphviz (`@viz-js/viz`)
- Graph blocks support:
  - zoom in / zoom out / reset
  - scrollable viewport
  - correct Graphviz sizing including `pt` units
  - title bar with compact controls
- Diagram failures are isolated per block and show fallback UI instead of breaking the whole preview

### Code Block Rendering
- General code blocks use a custom `CodeBlock` component
- Supported highlighted languages currently include:
  - `javascript`, `js`
  - `typescript`, `ts`
  - `json`
  - `ini`
  - `cpp`, `c++`, `cc`, `cxx`, `hpp`, `h`
  - `csharp`, `c#`, `cs`
  - `markdown`, `md`
  - `python`, `py`
  - `bash`, `sh`, `shell`, `zsh`
  - `cmd`
  - `powershell`, `pwsh`, `ps1`
  - `yaml`, `yml`
  - `html`
  - `css`
  - `sql`
  - `diff`
- Bash highlighting specifically distinguishes:
  - commands like `mkdir`, `rm`
  - options like `-p`, `-rf`
  - variables like `$HOME`

### Input / File Loading
- Input panel was simplified into a pure Markdown editing surface
- Removed legacy title/description/upload button UI from the left panel
- Markdown files can be dropped onto:
  - the input panel
  - the preview panel
- Both routes load the file into the shared editor state

## Important Files

### App / Layout
- [App.tsx](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/App.tsx)
- [styles.css](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/styles.css)

### Input / Preview
- [MarkdownInputPanel.tsx](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/components/MarkdownInputPanel.tsx)
- [MarkdownPreview.tsx](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/components/MarkdownPreview.tsx)
- [readDroppedMarkdownFile.ts](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/lib/readDroppedMarkdownFile.ts)

### Code / Diagram Rendering
- [CodeBlock.tsx](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/components/CodeBlock.tsx)
- [DiagramBlock.tsx](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/components/DiagramBlock.tsx)
- [DlgraphBlockRenderer.tsx](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/components/DlgraphBlockRenderer.tsx)
- [MermaidBlockRenderer.tsx](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/components/MermaidBlockRenderer.tsx)
- [dlgraphRuntime.ts](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/lib/dlgraphRuntime.ts)

### Tests
- [App.test.tsx](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/App.test.tsx)
- [MarkdownInputPanel.test.tsx](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/components/MarkdownInputPanel.test.tsx)
- [MarkdownPreview.test.tsx](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/components/MarkdownPreview.test.tsx)
- [DlgraphBlockRenderer.test.tsx](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/components/DlgraphBlockRenderer.test.tsx)
- [markdownViewer.integration.test.tsx](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/integration/markdownViewer.integration.test.tsx)

## Recent Development Timeline

Key milestones, oldest to newest:
- `4bbeb5f` initial Markdown viewer with diagram rendering
- `2a4e3d9` switched `dlgraph`/`dot` rendering to Graphviz layout
- `fc71f64` added YAML frontmatter metadata table rendering
- `8b22bf7` added drag-and-drop Markdown file loading into the viewer
- `4ee93be` fixed fenced Markdown blocks to render as source blocks
- `39709c3` added draggable split view resize handle
- `bb17963` fixed preview pane width overflow
- `1543ae0` fixed DOT viewport sizing at 100% zoom
- `0154dd3` moved graph zoom controls into the title bar
- `9e0e7db` refined Markdown typography scale
- `7e1d2a8` added syntax highlighting for common code blocks
- `27b632a` tightened Markdown table spacing
- `5cac144` refined frontmatter table framing
- `09d92d9` tightened code block line spacing
- `83cf1cf` improved Bash code highlighting
- `857a3fd` added `cmd` and `powershell` code highlighting
- `2b51217` enabled dropping Markdown files into the preview panel
- `04eb76e` preserved line breaks in Markdown preview
- `8c9b5db` refined graph header sizing
- 2026-03-14 added `ini` code block highlighting for sections, keys, values, and comments
- 2026-03-14 added `cpp` code block highlighting with alias support for `c++`, `cc`, `cxx`, `hpp`, and `h`
- 2026-03-14 extended `cpp` highlighting to distinguish common class names, function names, and variable identifiers
- 2026-03-14 added `csharp` code block highlighting with alias support for `c#` and `cs`, including attributes, generic types, functions, and properties
- 2026-03-14 extended `javascript` highlighting to distinguish common class names, function names, properties, and variables
- 2026-03-14 added math equation rendering for `$...$` inline math and `$$...$$` display math
- 2026-03-14 enabled raw HTML rendering inside markdown content
- 2026-03-14 added inline color swatches for plain hex color text in markdown prose
- 2026-03-14 extended hex color swatches to frontmatter metadata values

## Current Styling Notes

- Preview typography is intentionally modern sans-serif, not serif
- Markdown tables have explicit borders and tightened padding
- Frontmatter no longer has a double-box look; only the table framing remains
- Graph title bars are compact; if revisiting graph UI, keep current header height as the baseline
- Code blocks are compact and use token-based highlighting, not a third-party syntax highlighter

## Verification Baseline

Before claiming completion on future changes, the recent workflow has consistently used:
- `npm test`
- `npm run build`

At the time of writing, the test suite count is in the low 30s and has been passing after each change.

## Known Tradeoffs / Things To Remember

- Code highlighting is custom regex/token based, not Prism/Shiki/Highlight.js
- That makes it lightweight and editable, but language coverage is intentionally partial rather than fully spec-complete
- Graph rendering currently depends on Graphviz wasm, which contributes to a large bundle warning during build
- The Vite build currently succeeds but still warns about large chunks
- Frontmatter support is intentionally simple and focused on top-level YAML key-value metadata

## Good Next Starting Points

If another thread continues this work, likely entry points are:
- Styling/UI tweaks: [styles.css](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/styles.css)
- Markdown rendering behavior: [MarkdownPreview.tsx](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/components/MarkdownPreview.tsx)
- Code highlighting behavior: [CodeBlock.tsx](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/components/CodeBlock.tsx)
- Diagram behavior: [DlgraphBlockRenderer.tsx](/Users/mangonine/Dev/AI/Codex/markdown-viewer/src/components/DlgraphBlockRenderer.tsx)
