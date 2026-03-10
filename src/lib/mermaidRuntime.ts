let initialized = false;

export async function renderMermaidDiagram(source: string) {
  const mermaid = (await import('mermaid')).default;

  if (!initialized) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      theme: 'neutral'
    });
    initialized = true;
  }

  const id = `mermaid-${Math.random().toString(36).slice(2, 10)}`;
  const { svg } = await mermaid.render(id, source);
  return svg;
}
