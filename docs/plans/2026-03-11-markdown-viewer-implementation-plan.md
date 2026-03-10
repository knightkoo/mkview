# Markdown Viewer Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a web-based single-page Markdown viewer that renders GFM and supports `mermaid` and `dlgraph` fenced code blocks with block-local fallback on rendering errors.

**Architecture:** Scaffold a React + TypeScript + Vite application, parse Markdown through a unified pipeline, and route `mermaid` and `dlgraph` fenced blocks into dedicated renderer components wrapped in a shared diagram block shell. Keep raw Markdown state in a single top-level component and test routing plus fallback behavior before expanding the UI.

**Tech Stack:** React, TypeScript, Vite, Vitest, Testing Library, unified, remark-parse, remark-gfm, rehype/react integration, Mermaid, dlgraph runtime, CSS or CSS modules

---

### Task 1: Scaffold the web app

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`
- Create: `src/vite-env.d.ts`

**Step 1: Write the failing test**

Create a smoke test file at `src/App.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders markdown input and preview regions', () => {
  render(<App />);
  expect(screen.getByLabelText(/markdown input/i)).toBeInTheDocument();
  expect(screen.getByRole('region', { name: /markdown preview/i })).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- src/App.test.tsx`
Expected: FAIL because the app and test tooling do not exist yet.

**Step 3: Write minimal implementation**

Create the Vite React TypeScript project files and the minimal `App` component:

```tsx
export default function App() {
  return (
    <main>
      <label htmlFor="markdown-input">Markdown Input</label>
      <textarea id="markdown-input" aria-label="Markdown Input" />
      <section aria-label="Markdown Preview" />
    </main>
  );
}
```

**Step 4: Run test to verify it passes**

Run: `npm test -- src/App.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add package.json tsconfig.json tsconfig.node.json vite.config.ts index.html src/main.tsx src/App.tsx src/styles.css src/vite-env.d.ts src/App.test.tsx
git commit -m "feat: scaffold markdown viewer app"
```

### Task 2: Add test tooling and base app layout

**Files:**
- Modify: `package.json`
- Modify: `vite.config.ts`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`
- Create: `src/test/setup.ts`

**Step 1: Write the failing test**

Expand `src/App.test.tsx` with:

```tsx
test('shows a split layout shell on desktop structure', () => {
  render(<App />);
  expect(screen.getByRole('main')).toHaveClass('app-shell');
  expect(screen.getByTestId('input-panel')).toBeInTheDocument();
  expect(screen.getByTestId('preview-panel')).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- src/App.test.tsx`
Expected: FAIL because the classes and test ids do not exist.

**Step 3: Write minimal implementation**

Add Vitest and Testing Library configuration, then update `App.tsx`:

```tsx
export default function App() {
  return (
    <main className="app-shell">
      <section data-testid="input-panel">
        <label htmlFor="markdown-input">Markdown Input</label>
        <textarea id="markdown-input" aria-label="Markdown Input" />
      </section>
      <section aria-label="Markdown Preview" data-testid="preview-panel" />
    </main>
  );
}
```

**Step 4: Run test to verify it passes**

Run: `npm test -- src/App.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add package.json vite.config.ts src/App.tsx src/styles.css src/test/setup.ts src/App.test.tsx
git commit -m "test: add app shell coverage"
```

### Task 3: Add Markdown input state and live preview text rendering

**Files:**
- Modify: `src/App.tsx`
- Create: `src/components/MarkdownInputPanel.tsx`
- Create: `src/components/MarkdownPreview.tsx`
- Create: `src/lib/sampleMarkdown.ts`
- Test: `src/components/MarkdownPreview.test.tsx`

**Step 1: Write the failing test**

Create `src/components/MarkdownPreview.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import MarkdownPreview from './MarkdownPreview';

test('renders plain markdown heading and paragraph content', () => {
  render(<MarkdownPreview source={'# Title\n\nHello'} />);
  expect(screen.getByRole('heading', { name: 'Title' })).toBeInTheDocument();
  expect(screen.getByText('Hello')).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- src/components/MarkdownPreview.test.tsx`
Expected: FAIL because the preview component and markdown pipeline do not exist.

**Step 3: Write minimal implementation**

Create the input and preview components, move state into `App.tsx`, and use a React Markdown/unified rendering path that supports headings and paragraphs.

```tsx
export default function App() {
  const [source, setSource] = useState(defaultMarkdown);
  return (
    <main className="app-shell">
      <MarkdownInputPanel source={source} onChange={setSource} />
      <MarkdownPreview source={source} />
    </main>
  );
}
```

**Step 4: Run test to verify it passes**

Run: `npm test -- src/components/MarkdownPreview.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add src/App.tsx src/components/MarkdownInputPanel.tsx src/components/MarkdownPreview.tsx src/lib/sampleMarkdown.ts src/components/MarkdownPreview.test.tsx
git commit -m "feat: render live markdown preview"
```

### Task 4: Add GFM support for tables and task lists

**Files:**
- Modify: `src/components/MarkdownPreview.tsx`
- Test: `src/components/MarkdownPreview.test.tsx`

**Step 1: Write the failing test**

Append to `src/components/MarkdownPreview.test.tsx`:

```tsx
test('renders GFM tables and task lists', () => {
  render(
    <MarkdownPreview
      source={'- [x] done\n\n| A | B |\n| - | - |\n| 1 | 2 |'}
    />
  );
  expect(screen.getByRole('checkbox')).toBeChecked();
  expect(screen.getByRole('table')).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- src/components/MarkdownPreview.test.tsx`
Expected: FAIL because GFM plugins are not wired in yet.

**Step 3: Write minimal implementation**

Enable GFM support in the Markdown pipeline:

```tsx
<ReactMarkdown remarkPlugins={[remarkGfm]}>{source}</ReactMarkdown>
```

**Step 4: Run test to verify it passes**

Run: `npm test -- src/components/MarkdownPreview.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add src/components/MarkdownPreview.tsx src/components/MarkdownPreview.test.tsx
git commit -m "feat: support gfm markdown syntax"
```

### Task 5: Route fenced diagram blocks through a shared diagram wrapper

**Files:**
- Modify: `src/components/MarkdownPreview.tsx`
- Create: `src/components/DiagramBlock.tsx`
- Create: `src/lib/diagramBlock.ts`
- Test: `src/components/MarkdownPreview.test.tsx`

**Step 1: Write the failing test**

Add to `src/components/MarkdownPreview.test.tsx`:

```tsx
test('routes mermaid and dlgraph fenced blocks into diagram containers', () => {
  render(
    <MarkdownPreview
      source={
        '```mermaid\ngraph TD\nA-->B\n```\n\n```dlgraph\nnode A\nnode B\n```'
      }
    />
  );
  expect(screen.getAllByTestId('diagram-block')).toHaveLength(2);
  expect(screen.getByText(/mermaid/i)).toBeInTheDocument();
  expect(screen.getByText(/dlgraph/i)).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- src/components/MarkdownPreview.test.tsx`
Expected: FAIL because fenced diagram blocks still render as plain code.

**Step 3: Write minimal implementation**

Create a helper that identifies `mermaid` and `dlgraph` languages and map those code blocks to `DiagramBlock`.

```tsx
if (isDiagramLanguage(language)) {
  return <DiagramBlock language={language} source={code} />;
}
```

**Step 4: Run test to verify it passes**

Run: `npm test -- src/components/MarkdownPreview.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add src/components/MarkdownPreview.tsx src/components/DiagramBlock.tsx src/lib/diagramBlock.ts src/components/MarkdownPreview.test.tsx
git commit -m "feat: route diagram fences through shared wrapper"
```

### Task 6: Implement Mermaid renderer success and fallback states

**Files:**
- Create: `src/components/MermaidBlockRenderer.tsx`
- Modify: `src/components/DiagramBlock.tsx`
- Test: `src/components/MermaidBlockRenderer.test.tsx`
- Test: `src/components/MarkdownPreview.test.tsx`

**Step 1: Write the failing test**

Create `src/components/MermaidBlockRenderer.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import MermaidBlockRenderer from './MermaidBlockRenderer';

test('shows a fallback message when mermaid rendering fails', async () => {
  render(<MermaidBlockRenderer source={'bad mermaid source'} />);
  expect(await screen.findByText(/unable to render mermaid/i)).toBeInTheDocument();
  expect(screen.getByText(/bad mermaid source/i)).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- src/components/MermaidBlockRenderer.test.tsx`
Expected: FAIL because the component does not exist.

**Step 3: Write minimal implementation**

Create the renderer with success/failure state and raw source fallback:

```tsx
export default function MermaidBlockRenderer({ source }: { source: string }) {
  const [state, setState] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    renderMermaid(source).then(
      () => setState('success'),
      (err) => {
        setError(String(err));
        setState('error');
      }
    );
  }, [source]);

  if (state === 'error') {
    return (
      <div>
        <p>Unable to render Mermaid diagram.</p>
        <pre>{source}</pre>
      </div>
    );
  }

  return <div data-testid="mermaid-output" />;
}
```

**Step 4: Run test to verify it passes**

Run: `npm test -- src/components/MermaidBlockRenderer.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add src/components/MermaidBlockRenderer.tsx src/components/DiagramBlock.tsx src/components/MermaidBlockRenderer.test.tsx src/components/MarkdownPreview.test.tsx
git commit -m "feat: add mermaid renderer fallback states"
```

### Task 7: Implement dlgraph renderer success and fallback states

**Files:**
- Create: `src/components/DlgraphBlockRenderer.tsx`
- Modify: `src/components/DiagramBlock.tsx`
- Test: `src/components/DlgraphBlockRenderer.test.tsx`
- Test: `src/components/MarkdownPreview.test.tsx`

**Step 1: Write the failing test**

Create `src/components/DlgraphBlockRenderer.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import DlgraphBlockRenderer from './DlgraphBlockRenderer';

test('shows a fallback message when dlgraph rendering fails', async () => {
  render(<DlgraphBlockRenderer source={'bad dlgraph source'} />);
  expect(await screen.findByText(/unable to render dlgraph/i)).toBeInTheDocument();
  expect(screen.getByText(/bad dlgraph source/i)).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- src/components/DlgraphBlockRenderer.test.tsx`
Expected: FAIL because the component does not exist.

**Step 3: Write minimal implementation**

Create the dlgraph renderer mirroring the Mermaid error contract:

```tsx
export default function DlgraphBlockRenderer({ source }: { source: string }) {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    renderDlgraph(source).catch((err) => setError(String(err)));
  }, [source]);

  if (error) {
    return (
      <div>
        <p>Unable to render dlgraph diagram.</p>
        <pre>{source}</pre>
      </div>
    );
  }

  return <div data-testid="dlgraph-output" />;
}
```

**Step 4: Run test to verify it passes**

Run: `npm test -- src/components/DlgraphBlockRenderer.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add src/components/DlgraphBlockRenderer.tsx src/components/DiagramBlock.tsx src/components/DlgraphBlockRenderer.test.tsx src/components/MarkdownPreview.test.tsx
git commit -m "feat: add dlgraph renderer fallback states"
```

### Task 8: Add file upload support to the input panel

**Files:**
- Modify: `src/components/MarkdownInputPanel.tsx`
- Test: `src/components/MarkdownInputPanel.test.tsx`

**Step 1: Write the failing test**

Create `src/components/MarkdownInputPanel.test.tsx`:

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import MarkdownInputPanel from './MarkdownInputPanel';

test('loads markdown text from an uploaded file', async () => {
  const onChange = vi.fn();
  render(<MarkdownInputPanel source="" onChange={onChange} />);
  const file = new File(['# Uploaded'], 'sample.md', { type: 'text/markdown' });
  fireEvent.change(screen.getByLabelText(/upload markdown/i), {
    target: { files: [file] },
  });
  expect(await vi.waitFor(() => onChange)).toHaveBeenCalled();
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- src/components/MarkdownInputPanel.test.tsx`
Expected: FAIL because upload support does not exist.

**Step 3: Write minimal implementation**

Use a file input and `File.text()`:

```tsx
async function handleFileChange(file: File) {
  const text = await file.text();
  onChange(text);
}
```

**Step 4: Run test to verify it passes**

Run: `npm test -- src/components/MarkdownInputPanel.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add src/components/MarkdownInputPanel.tsx src/components/MarkdownInputPanel.test.tsx
git commit -m "feat: add markdown file upload input"
```

### Task 9: Refine responsive styling for desktop and mobile

**Files:**
- Modify: `src/styles.css`
- Test: `src/App.test.tsx`

**Step 1: Write the failing test**

Add a structural assertion to `src/App.test.tsx`:

```tsx
test('uses semantic panels for responsive layout', () => {
  render(<App />);
  expect(screen.getByTestId('input-panel').tagName).toBe('SECTION');
  expect(screen.getByTestId('preview-panel').tagName).toBe('SECTION');
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- src/App.test.tsx`
Expected: FAIL if the structure was changed during earlier tasks.

**Step 3: Write minimal implementation**

Keep semantic section markup and add responsive CSS:

```css
.app-shell {
  display: grid;
  grid-template-columns: minmax(18rem, 24rem) 1fr;
}

@media (max-width: 768px) {
  .app-shell {
    grid-template-columns: 1fr;
  }
}
```

**Step 4: Run test to verify it passes**

Run: `npm test -- src/App.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add src/styles.css src/App.test.tsx
git commit -m "style: add responsive viewer layout"
```

### Task 10: Add integration coverage for mixed content and isolated failures

**Files:**
- Create: `src/integration/markdownViewer.integration.test.tsx`
- Modify: `src/lib/sampleMarkdown.ts`

**Step 1: Write the failing test**

Create `src/integration/markdownViewer.integration.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import MarkdownPreview from '../components/MarkdownPreview';

test('renders prose, gfm content, valid diagrams, and fallback for invalid diagrams together', async () => {
  render(
    <MarkdownPreview
      source={`# Demo

- [x] done

| A | B |
| - | - |
| 1 | 2 |

\`\`\`mermaid
graph TD
A-->B
\`\`\`

\`\`\`dlgraph
bad source
\`\`\``}
    />
  );

  expect(screen.getByRole('heading', { name: 'Demo' })).toBeInTheDocument();
  expect(screen.getByRole('table')).toBeInTheDocument();
  expect(await screen.findByTestId('mermaid-output')).toBeInTheDocument();
  expect(await screen.findByText(/unable to render dlgraph/i)).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- src/integration/markdownViewer.integration.test.tsx`
Expected: FAIL until all rendering pieces are connected.

**Step 3: Write minimal implementation**

Connect preview rendering so:

- normal markdown still renders
- Mermaid success output appears
- dlgraph failure fallback appears without breaking the rest of the preview

**Step 4: Run test to verify it passes**

Run: `npm test -- src/integration/markdownViewer.integration.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add src/integration/markdownViewer.integration.test.tsx src/lib/sampleMarkdown.ts
git commit -m "test: cover mixed markdown and diagram rendering"
```

### Task 11: Document local development workflow

**Files:**
- Create: `README.md`

**Step 1: Write the failing test**

Create a checklist in the task itself because docs do not need runtime tests:

```md
- install dependencies
- start dev server
- run tests
- describe supported markdown and diagram fences
```

**Step 2: Run test to verify it fails**

Run: `test -f README.md`
Expected: FAIL because the file does not exist.

**Step 3: Write minimal implementation**

Document:

- project purpose
- available scripts
- supported syntax
- example `mermaid` and `dlgraph` fences

**Step 4: Run test to verify it passes**

Run: `test -f README.md`
Expected: PASS

**Step 5: Commit**

```bash
git add README.md
git commit -m "docs: add markdown viewer usage guide"
```
