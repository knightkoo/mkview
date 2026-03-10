import { useEffect, useState } from 'react';
import { renderMermaidDiagram } from '../lib/mermaidRuntime';

type MermaidBlockRendererProps = {
  source: string;
};

export default function MermaidBlockRenderer({
  source
}: MermaidBlockRendererProps) {
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    setSvg(null);
    setError(null);

    renderMermaidDiagram(source).then(
      (markup) => {
        if (!cancelled) {
          setSvg(markup);
        }
      },
      (reason: unknown) => {
        if (!cancelled) {
          setError(reason instanceof Error ? reason.message : String(reason));
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [source]);

  if (error) {
    return (
      <div className="diagram-fallback">
        <p className="diagram-error">Unable to render Mermaid diagram.</p>
        <pre className="diagram-source">{source}</pre>
      </div>
    );
  }

  if (!svg) {
    return <div className="diagram-loading">Rendering Mermaid diagram...</div>;
  }

  return (
    <div
      className="diagram-output"
      data-testid="mermaid-output"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
