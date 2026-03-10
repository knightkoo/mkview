import { useState } from 'react';

type MarkdownInputPanelProps = {
  source: string;
  onChange: (value: string) => void;
};

export default function MarkdownInputPanel({
  source,
  onChange
}: MarkdownInputPanelProps) {
  const [isDragActive, setIsDragActive] = useState(false);

  async function handleUpload(files: FileList | null) {
    const file = files?.[0];
    if (!file) {
      return;
    }

    const text = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(reader.error ?? new Error('Failed to read file'));
      reader.readAsText(file);
    });

    onChange(text);
  }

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
        void handleUpload(event.dataTransfer.files);
      }}
    >
      <div className="panel-header">
        <h1>Markdown Viewer</h1>
        <p>Paste Markdown and preview it live.</p>
      </div>
      <label htmlFor="markdown-input">Markdown Input</label>
      <textarea
        id="markdown-input"
        aria-label="Markdown Input"
        value={source}
        onChange={(event) => onChange(event.target.value)}
        className="markdown-input"
      />
      <label htmlFor="markdown-upload" className="upload-label">
        Upload Markdown
      </label>
      <input
        id="markdown-upload"
        aria-label="Upload Markdown"
        type="file"
        accept=".md,.markdown,text/markdown,text/plain"
        onChange={(event) => {
          void handleUpload(event.target.files);
        }}
      />
    </section>
  );
}
