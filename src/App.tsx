import { useEffect, useState } from 'react';
import MarkdownInputPanel from './components/MarkdownInputPanel';
import MarkdownPreview from './components/MarkdownPreview';
import { sampleMarkdown } from './lib/sampleMarkdown';

const DEFAULT_INPUT_WIDTH = 420;
const MIN_INPUT_WIDTH = 320;
const MAX_INPUT_WIDTH = 900;
const RESIZE_HANDLE_WIDTH = 12;
const STACKED_LAYOUT_BREAKPOINT = 960;
const STORAGE_KEY = 'markdown-viewer.input-width';
const SOURCE_STORAGE_KEY = 'markdown-viewer.session-source';

function getInitialSource() {
  const saved = window.sessionStorage.getItem(SOURCE_STORAGE_KEY);
  return saved ?? sampleMarkdown;
}

function getIsStackedLayout() {
  return window.innerWidth < STACKED_LAYOUT_BREAKPOINT;
}

export default function App() {
  const [source, setSource] = useState(getInitialSource);
  const [inputWidth, setInputWidth] = useState(DEFAULT_INPUT_WIDTH);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isNarrowViewport, setIsNarrowViewport] = useState(getIsStackedLayout);
  const [resetScrollKey, setResetScrollKey] = useState(0);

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

  useEffect(() => {
    window.sessionStorage.setItem(SOURCE_STORAGE_KEY, source);
  }, [source]);

  useEffect(() => {
    const handleResize = () => {
      setIsNarrowViewport(getIsStackedLayout());
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const isSidebarHidden = sidebarCollapsed || isNarrowViewport;

  function handleDroppedSource(nextSource: string) {
    setSource(nextSource);
    setResetScrollKey((current) => current + 1);
  }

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
    <>
      {sidebarCollapsed && !isNarrowViewport ? (
        <button
          type="button"
          className="sidebar-reopen-button"
          aria-label="Expand sidebar"
          onClick={() => {
            setSidebarCollapsed(false);
          }}
        >
          <span aria-hidden="true">→</span>
        </button>
      ) : null}
      <main
        className="app-shell"
        style={{
          gridTemplateColumns: isSidebarHidden
            ? '0px 0px minmax(0, 1fr)'
            : `${inputWidth}px ${RESIZE_HANDLE_WIDTH}px minmax(0, 1fr)`
        }}
      >
        {isSidebarHidden ? null : (
          <MarkdownInputPanel
            source={source}
            onChange={setSource}
            onDropSource={handleDroppedSource}
            resetScrollKey={resetScrollKey}
            onCollapse={() => {
              setSidebarCollapsed(true);
            }}
          />
        )}
        {isSidebarHidden ? null : (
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
        )}
        <MarkdownPreview
          source={source}
          onSourceChange={handleDroppedSource}
          resetScrollKey={resetScrollKey}
          style={isSidebarHidden ? { gridColumn: '3' } : undefined}
        />
      </main>
    </>
  );
}
