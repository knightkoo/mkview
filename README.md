# Markdown Viewer

Single-page web viewer for GitHub Flavored Markdown with diagram block support.

## Scripts

- `npm install`
- `npm run dev`
- `npm test`
- `npm run build`

## Supported Markdown

- Headings
- Lists and task lists
- Tables
- Links
- Quotes
- Fenced code blocks

## Supported Diagram Fences

Mermaid:

```md
```mermaid
graph TD
  A --> B
```
```

dlgraph:

```md
```dlgraph
node A
node B
A -> B
```
```

## Notes

- Mermaid uses the Mermaid runtime in the browser.
- `dlgraph` is currently implemented as a lightweight node/edge DSL renderer for `node X` and `X -> Y` syntax.
- Diagram failures are isolated to the block that failed.
