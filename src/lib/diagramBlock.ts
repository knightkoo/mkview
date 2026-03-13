import type { ReactNode } from 'react';

const DIAGRAM_LANGUAGES = new Set(['mermaid', 'dlgraph', 'dot']);

export function normalizeLanguage(className?: string) {
  if (!className) {
    return null;
  }

  const match = className.match(/language-([a-z0-9_+#-]+)/i);
  return match ? match[1].toLowerCase() : null;
}

export function isDiagramLanguage(
  language: string
): language is 'mermaid' | 'dlgraph' | 'dot' {
  return DIAGRAM_LANGUAGES.has(language);
}

export function extractCodeText(children: ReactNode): string {
  if (Array.isArray(children)) {
    return children.map((child) => extractCodeText(child)).join('');
  }

  if (typeof children === 'string') {
    return children.replace(/\n$/, '');
  }

  if (typeof children === 'number') {
    return String(children);
  }

  return '';
}
