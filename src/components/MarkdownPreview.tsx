import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import DiagramBlock from './DiagramBlock';
import { extractCodeText, isDiagramLanguage, normalizeLanguage } from '../lib/diagramBlock';
import { extractFrontmatter } from '../lib/frontmatter';

type MarkdownPreviewProps = {
  source: string;
};

export default function MarkdownPreview({ source }: MarkdownPreviewProps) {
  const { content, metadata } = extractFrontmatter(source);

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
        {metadata ? (
          <section className="frontmatter-card" aria-label="Document Metadata">
            <table className="frontmatter-table" data-testid="frontmatter-table">
              <tbody>
                {metadata.map(([key, value]) => (
                  <tr key={key}>
                    <th scope="row">{key}</th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ) : null}
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
          {content}
        </ReactMarkdown>
      </div>
    </section>
  );
}
