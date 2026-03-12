import { useLayoutEffect, useRef, useState } from 'react';
import { readDroppedMarkdownFile } from '../lib/readDroppedMarkdownFile';

type MarkdownInputPanelProps = {
  source: string;
  onChange: (value: string) => void;
  onCollapse: () => void;
};

export default function MarkdownInputPanel({
  source,
  onChange,
  onCollapse
}: MarkdownInputPanelProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  function syncTextareaHeight() {
    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }

    textarea.style.height = '0px';
    textarea.style.height = `${textarea.scrollHeight}px`;
  }

  useLayoutEffect(() => {
    syncTextareaHeight();
  }, [source]);

  return (
    <section
      data-testid="input-panel"
      className={`panel input-panel${isDragActive ? ' input-panel-dragging' : ''}`}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragActive(true);
      }}
      onDragEnter={(event) => {
        event.preventDefault();
        setIsDragActive(true);
      }}
      onDragLeave={(event) => {
        event.preventDefault();
        if (event.currentTarget === event.target) {
          setIsDragActive(false);
        }
      }}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragActive(false);
        void readDroppedMarkdownFile(event.dataTransfer.files).then((text) => {
          if (text !== null) {
            onChange(text);
          }
        });
      }}
    >
      <div className="input-panel-header">
        <button
          type="button"
          className="sidebar-toggle-button"
          aria-label="Collapse sidebar"
          onClick={onCollapse}
        >
          <span className="sidebar-toggle-icon" aria-hidden="true">
            ←
          </span>
          <span>Collapse sidebar</span>
        </button>
      </div>
      <textarea
        ref={textareaRef}
        id="markdown-input"
        aria-label="Markdown Input"
        placeholder="Paste Markdown here"
        value={source}
        onChange={(event) => {
          onChange(event.target.value);
          syncTextareaHeight();
        }}
        className="markdown-input"
      />
    </section>
  );
}
