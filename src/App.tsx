import { useEffect, useState } from 'react';
import MarkdownInputPanel from './components/MarkdownInputPanel';
import MarkdownPreview from './components/MarkdownPreview';
import { sampleMarkdown } from './lib/sampleMarkdown';

const DEFAULT_INPUT_WIDTH = 420;
const MIN_INPUT_WIDTH = 320;
const MAX_INPUT_WIDTH = 900;
const RESIZE_HANDLE_WIDTH = 12;
const STORAGE_KEY = 'markdown-viewer.input-width';

export default function App() {
  const [source, setSource] = useState(sampleMarkdown);
  const [inputWidth, setInputWidth] = useState(DEFAULT_INPUT_WIDTH);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return;
    }

    const width = Number(saved);
    if (Number.isFinite(width)) {
      setInputWidth(Math.min(MAX_INPUT_WIDTH, Math.max(MIN_INPUT_WIDTH, width)));
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, String(inputWidth));
  }, [inputWidth]);

  function startResize(startX: number) {
    const handleMove = (event: MouseEvent) => {
      if (!Number.isFinite(event.clientX)) {
        return;
      }

      setInputWidth((currentWidth) => {
        const nextWidth = currentWidth + (event.clientX - startX);
        startX = event.clientX;
        return Math.min(MAX_INPUT_WIDTH, Math.max(MIN_INPUT_WIDTH, nextWidth));
      });
    };

    const handleUp = () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      document.body.classList.remove('resizing-panels');
    };

    document.body.classList.add('resizing-panels');
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
  }

  return (
    <main
      className="app-shell"
      style={{
        gridTemplateColumns: `${inputWidth}px ${RESIZE_HANDLE_WIDTH}px minmax(0, 1fr)`
      }}
    >
      <MarkdownInputPanel source={source} onChange={setSource} />
      <div
        className="resize-handle"
        data-testid="resize-handle"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize panels"
        onMouseDown={(event) => {
          event.preventDefault();
          startResize(event.clientX);
        }}
      />
      <MarkdownPreview source={source} onSourceChange={setSource} />
    </main>
  );
}
