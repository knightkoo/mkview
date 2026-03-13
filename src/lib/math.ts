export function normalizeDisplayMath(source: string) {
  return source.replace(/(^|\n)\$\$([^\n]+)\$\$(?=\n|$)/g, (_match, prefix: string, expression: string) => {
    return `${prefix}$$\n${expression.trim()}\n$$`;
  });
}
