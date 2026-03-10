import { useEffect, useState } from 'react';
import { renderDlgraphDiagram } from '../lib/dlgraphRuntime';

type DlgraphBlockRendererProps = {
  source: string;
};

export default function DlgraphBlockRenderer({
  source
}: DlgraphBlockRendererProps) {
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    setSvg(null);
    setError(null);

    renderDlgraphDiagram(source).then(
      (markup) => {
        if (!cancelled) {
          setSvg(markup);
        }
      },
      (reason: unknown) => {
        if (!cancelled) {
          setSvg(null);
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
        <p className="diagram-error">Unable to render dlgraph diagram.</p>
        <pre className="diagram-source">{source}</pre>
      </div>
    );
  }

  if (!svg) {
    return <div className="diagram-loading">Rendering dlgraph diagram...</div>;
  }

  return (
    <div
      className="diagram-output"
      data-testid="dlgraph-output"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
