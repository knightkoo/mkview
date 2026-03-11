type DiagramBlockProps = {
  language: 'mermaid' | 'dlgraph' | 'dot';
  source: string;
};

import DlgraphBlockRenderer from './DlgraphBlockRenderer';
import MermaidBlockRenderer from './MermaidBlockRenderer';

export default function DiagramBlock({ language, source }: DiagramBlockProps) {
  return (
    <figure className="diagram-block" data-testid="diagram-block">
      {language === 'mermaid' ? (
        <>
          <figcaption className="diagram-caption">{language}</figcaption>
          <MermaidBlockRenderer source={source} />
        </>
      ) : (
        <DlgraphBlockRenderer source={source} title={language} />
      )}
    </figure>
  );
}
