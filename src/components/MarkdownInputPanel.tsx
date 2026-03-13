import { useLayoutEffect, useRef, useState } from 'react';
import {
  readDroppedMarkdownFile,
  UnsupportedDroppedFileError
} from '../lib/readDroppedMarkdownFile';

type MarkdownInputPanelProps = {
  source: string;
  onChange: (value: string) => void;
  onCollapse: () => void;
  onDropSource?: (value: string) => void;
  resetScrollKey?: number;
};

export default function MarkdownInputPanel({
  source,
  onChange,
  onCollapse,
  onDropSource,
  resetScrollKey = 0
}: MarkdownInputPanelProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useLayoutEffect(() => {
    if (!textareaRef.current) {
      return;
    }

    textareaRef.current.scrollTop = 0;
  }, [resetScrollKey]);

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
        void readDroppedMarkdownFile(event.dataTransfer.files)
          .then((text) => {
            if (text !== null) {
              if (onDropSource) {
                onDropSource(text);
                return;
              }

              onChange(text);
            }
          })
          .catch((error: unknown) => {
            if (error instanceof UnsupportedDroppedFileError) {
              window.alert('This file type is not allowed.');
              return;
            }

            throw error;
          });
      }}
    >
      <div className="input-panel-header" data-testid="input-panel-header">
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
        }}
        className="markdown-input"
      />
    </section>
  );
}
