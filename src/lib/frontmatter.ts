type FrontmatterResult = {
  content: string;
  metadata: Array<[key: string, value: string]> | null;
};

export function extractFrontmatter(source: string): FrontmatterResult {
  if (!source.startsWith('---\n')) {
    return { content: source, metadata: null };
  }

  const closingIndex = source.indexOf('\n---', 4);
  if (closingIndex === -1) {
    return { content: source, metadata: null };
  }

  const frontmatterBody = source.slice(4, closingIndex);
  const contentStart = closingIndex + 4;
  const remaining = source.slice(contentStart).replace(/^\n+/, '');

  const metadata: Array<[string, string]> = [];
  const lines = frontmatterBody.split('\n').filter(Boolean);

  for (const line of lines) {
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.+)$/);
    if (!match) {
      return { content: source, metadata: null };
    }

    metadata.push([match[1], match[2]]);
  }

  if (metadata.length === 0) {
    return { content: source, metadata: null };
  }

  return {
    content: remaining,
    metadata
  };
}
