# Markdown Viewer Design

**Date:** 2026-03-11

## Goal

Build a web-based single-page Markdown viewer that renders GitHub Flavored Markdown and provides strong support for `mermaid` and `dlgraph` fenced code blocks.

## Product Scope

- Web app
- Single-page viewer
- Static rendering focused
- GFM syntax support
- Diagram support through fenced code block extensions

Out of scope for the first version:

- Multi-document browsing
- Rich editing workflows
- MDX or custom embedded components
- Export, print, or presentation tooling
- Advanced diagram interactions such as zooming or panning

## Recommended Architecture

Use a React-based client application with a unified Markdown pipeline. Parse Markdown into an AST, map standard Markdown nodes to normal React renderers, and route `mermaid` and `dlgraph` fenced blocks into dedicated diagram renderer components.

This separates document parsing from diagram execution. A broken diagram should only fail its own block render, not the entire preview.

## Main Layers

### 1. Input Layer

Accept Markdown through:

- Textarea paste/edit input
- Local file upload

This layer owns only raw Markdown text and basic input-mode UX.

### 2. Markdown Pipeline

Parse Markdown with GFM support and identify fenced code blocks. Standard nodes continue through the normal renderer path. Diagram nodes are tagged and passed to dedicated components with:

- language
- raw source
- optional metadata

### 3. Diagram Renderers

Dedicated block renderers handle each diagram type:

- `MermaidBlockRenderer`
- `DlgraphBlockRenderer`

Each renderer receives the raw block source and is responsible for:

- invoking the underlying diagram engine
- showing rendered output
- surfacing block-local errors

### 4. Presentation UI

Provide a simple responsive layout:

- Desktop: split input and preview
- Mobile: stacked layout with preview-first readability

The UI should prioritize document readability rather than editor-like chrome.

## Component Structure

- `AppShell`
- `MarkdownInputPanel`
- `MarkdownPreview`
- `DiagramBlock`
- `MermaidBlockRenderer`
- `DlgraphBlockRenderer`

### Responsibilities

`AppShell` owns the raw Markdown source and global viewer state.

`MarkdownInputPanel` handles text entry and file upload.

`MarkdownPreview` runs the Markdown pipeline and maps nodes to renderers.

`DiagramBlock` provides shared UI for diagram blocks, including:

- optional heading/label
- raw source reveal
- fallback container
- retry hook if needed later

The renderer-specific components should not duplicate that shared shell.

## Data Flow

1. User enters or uploads Markdown
2. App state updates the source string
3. Unified pipeline parses Markdown with GFM support
4. Standard nodes render through normal Markdown components
5. `mermaid` and `dlgraph` fenced blocks route to dedicated renderers
6. Each renderer attempts block-local output generation
7. Success shows diagram output; failure shows a fallback card with source visibility

The rendering contract should stay close to pure input/output behavior so tests stay clear and deterministic.

## Supported Syntax

First-version Markdown support:

- Headings
- Paragraphs
- Lists
- Task lists
- Blockquotes
- Tables
- Links
- Inline code
- Fenced code blocks
- Horizontal rules

Diagram support:

- ```` ```mermaid ````
- ```` ```dlgraph ````

The viewer should pass diagram block contents through with minimal mutation so users can rely on the native syntax of each engine.

## Error Handling

Diagram failures must be isolated to the block that failed.

Required behavior:

- The rest of the document still renders
- The failing block shows a visible fallback state
- The fallback includes a concise failure message
- The raw source remains accessible for debugging

This is a core quality bar for "strong support" because users need to see where rendering failed rather than getting a blank preview.

## Success Criteria

- GFM documents render cleanly and readably
- Mermaid blocks render reliably through the viewer
- Dlgraph blocks render with the same block UX contract
- A single broken diagram does not break the whole preview
- The layout works on desktop and mobile
- Core renderer routing and fallback behavior are covered by tests

## Technical Direction

- React
- TypeScript
- Vite
- `unified`
- `remark-parse`
- `remark-gfm`
- `remark-rehype` or an equivalent React-friendly pipeline layer

Styling should begin with straightforward local CSS or CSS modules. A design system is unnecessary at this stage.

## Testing Strategy

Focus on output stability rather than abstract logic coverage.

### Unit Tests

Verify fenced code blocks are classified correctly:

- normal fenced code stays normal
- `mermaid` routes to Mermaid renderer
- `dlgraph` routes to Dlgraph renderer

### Component Tests

Verify each renderer handles:

- valid diagram input
- invalid diagram input
- fallback rendering on failure

### Integration Tests

Use a sample Markdown document containing:

- normal prose
- table/list content
- one valid diagram
- one invalid diagram

The expected result is a fully rendered preview with only the invalid block falling back.

## Follow-Up

The next step is to write the implementation plan before any code work begins.
