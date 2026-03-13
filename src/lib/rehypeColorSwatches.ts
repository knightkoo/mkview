import { splitHexColorText } from './colorSwatches';

type HastNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

const SKIPPED_TAGS = new Set(['code', 'kbd', 'pre', 'script', 'style']);

function hasKatexClass(node: HastNode) {
  const className = node.properties?.className;
  if (!Array.isArray(className)) {
    return false;
  }

  return className.includes('katex');
}

function createTextNode(value: string): HastNode {
  return { type: 'text', value };
}

function createColorChipNode(color: string): HastNode {
  return {
    type: 'element',
    tagName: 'span',
    properties: { className: ['markdown-color-chip'] },
    children: [
      createTextNode(color),
      {
        type: 'element',
        tagName: 'span',
        properties: {
          className: ['markdown-color-swatch'],
          'data-color': color,
          'aria-hidden': 'true'
        },
        children: []
      }
    ]
  };
}

function replaceHexColors(node: HastNode) {
  if (node.type !== 'text' || !node.value) {
    return [node];
  }

  const splitParts = splitHexColorText(node.value);
  if (splitParts.length === 1 && splitParts[0].type === 'text') {
    return [node];
  }

  const parts = splitParts.map((part) =>
    part.type === 'color' ? createColorChipNode(part.value) : createTextNode(part.value)
  );

  return parts;
}

function walk(node: HastNode) {
  if (!node.children || SKIPPED_TAGS.has(node.tagName ?? '') || hasKatexClass(node)) {
    return;
  }

  const nextChildren: HastNode[] = [];
  for (const child of node.children) {
    if (child.type === 'text') {
      nextChildren.push(...replaceHexColors(child));
      continue;
    }

    walk(child);
    nextChildren.push(child);
  }

  node.children = nextChildren;
}

export default function rehypeColorSwatches() {
  return (tree: HastNode) => {
    walk(tree);
  };
}
