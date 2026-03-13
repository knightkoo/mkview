export type ColorTextPart =
  | { type: 'text'; value: string }
  | { type: 'color'; value: string };

const HEX_COLOR_PATTERN = /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;

export function splitHexColorText(text: string): ColorTextPart[] {
  const parts: ColorTextPart[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(HEX_COLOR_PATTERN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      parts.push({ type: 'text', value: text.slice(lastIndex, index) });
    }

    parts.push({ type: 'color', value: match[0] });
    lastIndex = index + match[0].length;
  }

  if (parts.length === 0) {
    return [{ type: 'text', value: text }];
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return parts;
}
