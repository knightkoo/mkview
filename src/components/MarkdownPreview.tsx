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
      const child = Array.isArray(children) ? children[0] : children;
      const className =
        typeof child === 'object' &&
        child !== null &&
        'props' in child &&
        typeof child.props === 'object' &&
        child.props !== null &&
        'className' in child.props &&
        typeof child.props.className === 'string'
          ? child.props.className
          : undefined;

      const language = normalizeLanguage(className);
      if (language && isDiagramLanguage(language)) {
        return <>{children}</>;
      }

      return (
        <pre className="code-block" data-testid="code-block">
          {children}
        </pre>
      );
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
