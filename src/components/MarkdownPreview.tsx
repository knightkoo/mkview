import { Children, isValidElement, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import CodeBlock from './CodeBlock';
import DiagramBlock from './DiagramBlock';
import { extractCodeText, isDiagramLanguage, normalizeLanguage } from '../lib/diagramBlock';
import { extractFrontmatter } from '../lib/frontmatter';
import { normalizeDisplayMath } from '../lib/math';
import {
  readDroppedMarkdownFile,
  UnsupportedDroppedFileError
} from '../lib/readDroppedMarkdownFile';

type MarkdownPreviewProps = {
  source: string;
  onSourceChange?: (value: string) => void;
  style?: React.CSSProperties;
  resetScrollKey?: number;
};

export default function MarkdownPreview({
  source,
  onSourceChange,
  style,
  resetScrollKey = 0
}: MarkdownPreviewProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const panelRef = useRef<HTMLElement | null>(null);
  const { content, metadata } = extractFrontmatter(source);
  const normalizedContent = normalizeDisplayMath(content);

  useLayoutEffect(() => {
    if (!panelRef.current) {
      return;
    }

    panelRef.current.scrollTop = 0;
  }, [resetScrollKey]);

  const components: Components = {
    code({ className, children, ...props }) {
      const language = normalizeLanguage(className);
      if (!language || !isDiagramLanguage(language)) {
        const inlineClassName = className ? className : 'inline-code';
        return (
          <code className={inlineClassName} {...props}>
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

      const source =
        typeof child === 'object' &&
        child !== null &&
        'props' in child &&
        typeof child.props === 'object' &&
        child.props !== null &&
        'children' in child.props
          ? extractCodeText(child.props.children)
          : extractCodeText(children);

      return <CodeBlock language={language ?? undefined} source={source} />;
    },
    li({ children, node: _node, ...props }) {
      const childNodes = Children.toArray(children).filter((child) => {
        return typeof child !== 'string' || child.trim().length > 0;
      });
      const paragraphChild =
        childNodes.length === 1 && isValidElement<{ children?: ReactNode }>(childNodes[0])
          ? childNodes[0]
          : null;
      const content =
        paragraphChild?.type === 'p'
          ? paragraphChild.props.children
          : children;

      return <li {...props}>{content}</li>;
    },
    h1({ children, ...props }) {
      return (
        <>
          <h1 {...props} className="markdown-heading-title">{children}</h1>
          <hr className="markdown-heading-divider" />
        </>
      );
    },
    kbd({ children, ...props }) {
      return (
        <kbd {...props} className="markdown-kbd">
          {children}
        </kbd>
      );
    },
    blockquote({ children, ...props }) {
      return (
        <blockquote {...props} className="markdown-blockquote">
          {children}
        </blockquote>
      );
    }
  };

  return (
    <section
      ref={panelRef}
      aria-label="Markdown Preview"
      data-testid="preview-panel"
      style={style}
      className={`panel preview-panel${isDragActive ? ' preview-panel-dragging' : ''}`}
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
        if (!onSourceChange) {
          return;
        }

        void readDroppedMarkdownFile(event.dataTransfer.files)
          .then((text) => {
            if (text !== null) {
              onSourceChange(text);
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
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeRaw, rehypeKatex]}
          components={components}
        >
          {normalizedContent}
        </ReactMarkdown>
      </div>
    </section>
  );
}
