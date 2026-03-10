type DiagramBlockProps = {
  language: 'mermaid' | 'dlgraph' | 'dot';
  source: string;
};

import DlgraphBlockRenderer from './DlgraphBlockRenderer';
import MermaidBlockRenderer from './MermaidBlockRenderer';

export default function DiagramBlock({ language, source }: DiagramBlockProps) {
  return (
    <figure className="diagram-block" data-testid="diagram-block">
      <figcaption className="diagram-caption">{language}</figcaption>
      {language === 'mermaid' ? (
        <MermaidBlockRenderer source={source} />
      ) : (
        <DlgraphBlockRenderer source={source} />
      )}
    </figure>
  );
}
