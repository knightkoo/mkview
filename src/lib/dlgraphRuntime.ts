type GraphNode = {
  id: string;
};

type GraphEdge = {
  from: string;
  to: string;
};

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function renderDlgraphDiagram(source: string) {
  const lines = source
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const nodes = new Map<string, GraphNode>();
  const edges: GraphEdge[] = [];

  for (const line of lines) {
    const nodeMatch = line.match(/^node\s+([A-Za-z0-9_-]+)$/);
    if (nodeMatch) {
      nodes.set(nodeMatch[1], { id: nodeMatch[1] });
      continue;
    }

    const edgeMatch = line.match(/^([A-Za-z0-9_-]+)\s*->\s*([A-Za-z0-9_-]+)$/);
    if (edgeMatch) {
      const [, from, to] = edgeMatch;
      nodes.set(from, { id: from });
      nodes.set(to, { id: to });
      edges.push({ from, to });
      continue;
    }

    throw new Error(`Unsupported dlgraph syntax: ${line}`);
  }

  if (nodes.size === 0) {
    throw new Error('No nodes found in dlgraph source');
  }

  const nodeList = Array.from(nodes.values());
  const width = Math.max(280, nodeList.length * 170);
  const height = 170;
  const nodeWidth = 108;
  const nodeHeight = 44;
  const startX = 40;
  const gap = 140;
  const nodeY = 72;
  const centerY = nodeY + nodeHeight / 2;

  const positions = new Map<string, { x: number; y: number }>();

  nodeList.forEach((node, index) => {
    positions.set(node.id, { x: startX + index * gap, y: nodeY });
  });

  const marker = `
    <defs>
      <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#7c5e10" />
      </marker>
    </defs>
  `;

  const edgeMarkup = edges
    .map((edge) => {
      const from = positions.get(edge.from);
      const to = positions.get(edge.to);

      if (!from || !to) {
        return '';
      }

      const x1 = from.x + nodeWidth;
      const y1 = from.y + nodeHeight / 2;
      const x2 = to.x;
      const y2 = to.y + nodeHeight / 2;

      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#7c5e10" stroke-width="2.5" marker-end="url(#arrow)" />`;
    })
    .join('');

  const nodeMarkup = nodeList
    .map((node) => {
      const position = positions.get(node.id);

      if (!position) {
        return '';
      }

      return `
        <g>
          <rect x="${position.x}" y="${position.y}" width="${nodeWidth}" height="${nodeHeight}" rx="14" fill="#fff7dd" stroke="#b88f3a" stroke-width="2" />
          <text x="${position.x + nodeWidth / 2}" y="${centerY}" text-anchor="middle" dominant-baseline="middle" fill="#3e2f08" font-family="Georgia, serif" font-size="16">${escapeHtml(node.id)}</text>
        </g>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="dlgraph diagram">
      ${marker}
      ${edgeMarkup}
      ${nodeMarkup}
    </svg>
  `;
}
