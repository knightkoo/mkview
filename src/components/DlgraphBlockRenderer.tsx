import { useEffect, useState } from 'react';
import { renderDlgraphDiagram } from '../lib/dlgraphRuntime';

type DlgraphBlockRendererProps = {
  source: string;
  title: 'dlgraph' | 'dot';
};

type SvgDimensions = {
  width: number;
  height: number;
};

function convertSvgLengthToPixels(value: number, unit?: string) {
  if (!unit || unit === 'px') {
    return value;
  }

  if (unit === 'pt') {
    return value * (96 / 72);
  }

  return value;
}

function extractSvgDimensions(svg: string): SvgDimensions {
  const widthMatch = svg.match(/\bwidth="([0-9.]+)(pt|px)?"/i);
  const heightMatch = svg.match(/\bheight="([0-9.]+)(pt|px)?"/i);

  if (widthMatch && heightMatch) {
    return {
      width: convertSvgLengthToPixels(Number(widthMatch[1]), widthMatch[2]?.toLowerCase()),
      height: convertSvgLengthToPixels(Number(heightMatch[1]), heightMatch[2]?.toLowerCase())
    };
  }

  const viewBoxMatch = svg.match(/\bviewBox="([0-9.\s-]+)"/i);
  if (viewBoxMatch) {
    const [, rawViewBox] = viewBoxMatch;
    const values = rawViewBox
      .trim()
      .split(/\s+/)
      .map((value) => Number(value));

    if (values.length === 4 && values.every((value) => Number.isFinite(value))) {
      return {
        width: values[2],
        height: values[3]
      };
    }
  }

  return { width: 800, height: 600 };
}

export default function DlgraphBlockRenderer({
  source,
  title
}: DlgraphBlockRendererProps) {
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [dimensions, setDimensions] = useState<SvgDimensions>({
    width: 800,
    height: 600
  });

  function clampScale(nextScale: number) {
    return Math.min(2.5, Math.max(0.4, Number(nextScale.toFixed(2))));
  }

  function updateScale(delta: number) {
    setScale((currentScale) => clampScale(currentScale + delta));
  }

  const viewportHeight = dimensions.height * scale + 32;

  useEffect(() => {
    let cancelled = false;

    setSvg(null);
    setError(null);
    setScale(1);

    renderDlgraphDiagram(source).then(
      (markup) => {
        if (!cancelled) {
          setSvg(markup);
          setDimensions(extractSvgDimensions(markup));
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

  const header = (
    <div className="diagram-header">
      <div className="diagram-caption">{title}</div>
      <div className="diagram-toolbar">
        <button
          type="button"
          className="diagram-toolbar-button"
          aria-label="Zoom out graph"
          onClick={() => updateScale(-0.1)}
        >
          -
        </button>
        <button
          type="button"
          className="diagram-toolbar-button"
          aria-label="Reset graph zoom"
          onClick={() => setScale(1)}
        >
          {Math.round(scale * 100)}%
        </button>
        <button
          type="button"
          className="diagram-toolbar-button"
          aria-label="Zoom in graph"
          onClick={() => updateScale(0.1)}
        >
          +
        </button>
      </div>
    </div>
  );

  if (error) {
    return (
      <>
        {header}
        <div className="diagram-fallback">
          <p className="diagram-error">Unable to render dlgraph diagram.</p>
          <pre className="diagram-source">{source}</pre>
        </div>
      </>
    );
  }

  if (!svg) {
    return (
      <>
        {header}
        <div className="diagram-loading">Rendering dlgraph diagram...</div>
      </>
    );
  }

  return (
    <div className="diagram-output diagram-output--interactive">
      {header}
      <div
        className="diagram-viewport"
        data-testid="dlgraph-viewport"
        style={{ maxHeight: `${viewportHeight}px` }}
        onWheel={(event) => {
          if (!event.ctrlKey && !event.metaKey) {
            return;
          }

          event.preventDefault();
          updateScale(event.deltaY < 0 ? 0.1 : -0.1);
        }}
      >
        <div
          className="diagram-canvas"
          data-testid="dlgraph-canvas"
          style={{
            width: `${dimensions.width * scale}px`,
            height: `${dimensions.height * scale}px`
          }}
        >
          <div
            className="diagram-graph"
            data-testid="dlgraph-output"
            style={{
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              transform: `scale(${scale})`
            }}
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        </div>
      </div>
    </div>
  );
}
