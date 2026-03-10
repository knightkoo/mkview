import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import DiagramBlock from './DiagramBlock';
import { extractCodeText, isDiagramLanguage, normalizeLanguage } from '../lib/diagramBlock';

type MarkdownPreviewProps = {
  source: string;
};

export default function MarkdownPreview({ source }: MarkdownPreviewProps) {
  const components: Components = {
    code({ className, children, ...props }) {
      const language = normalizeLanguage(className);
      if (!language || !isDiagramLanguage(language)) {
        return (
          <code className={className} {...props}>
            {children}
          </code>
        );
      }

      return (
        <DiagramBlock language={language} source={extractCodeText(children)} />
      );
    },
    pre({ children }) {
      return <>{children}</>;
    }
  };

  return (
    <section
      aria-label="Markdown Preview"
      data-testid="preview-panel"
      className="panel preview-panel"
    >
      <div className="markdown-preview">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
          {source}
        </ReactMarkdown>
      </div>
    </section>
  );
}
