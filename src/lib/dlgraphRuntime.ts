import { instance } from '@viz-js/viz';

let vizPromise: ReturnType<typeof instance> | null = null;

function isDotGraph(source: string) {
  return /^(?:di)?graph\b[\s\S]*\{[\s\S]*\}\s*$/i.test(source.trim());
}

function escapeDotLabel(value: string) {
  return value.replaceAll('\\', '\\\\').replaceAll('"', '\\"');
}

function convertDslToDot(source: string) {
  const lines = source
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const nodes = new Set<string>();
  const edges: Array<{ from: string; to: string }> = [];

  for (const line of lines) {
    const nodeMatch = line.match(/^node\s+([A-Za-z0-9_-]+)$/);
    if (nodeMatch) {
      nodes.add(nodeMatch[1]);
      continue;
    }

    const edgeMatch = line.match(/^([A-Za-z0-9_-]+)\s*->\s*([A-Za-z0-9_-]+)$/);
    if (edgeMatch) {
      const [, from, to] = edgeMatch;
      nodes.add(from);
      nodes.add(to);
      edges.push({ from, to });
      continue;
    }

    throw new Error(`Unsupported dlgraph syntax: ${line}`);
  }

  if (nodes.size === 0) {
    throw new Error('No nodes found in dlgraph source');
  }

  const nodeStatements = Array.from(nodes).map(
    (node) => `"${escapeDotLabel(node)}";`
  );
  const edgeStatements = edges.map(
    (edge) =>
      `"${escapeDotLabel(edge.from)}" -> "${escapeDotLabel(edge.to)}";`
  );

  return `digraph G {
  rankdir=TB;
  node [shape=box];
  ${nodeStatements.join('\n  ')}
  ${edgeStatements.join('\n  ')}
}`;
}

async function getViz() {
  vizPromise ??= instance();
  return vizPromise;
}

export async function renderDlgraphDiagram(source: string) {
  const dotSource = isDotGraph(source) ? source : convertDslToDot(source);
  const viz = await getViz();
  return viz.renderString(dotSource, {
    format: 'svg',
    engine: 'dot'
  });
}
