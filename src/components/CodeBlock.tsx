import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

type CodeBlockProps = {
  language?: string;
  source: string;
};

type Token = {
  className?: string;
  value: string;
};

function normalizeCodeLanguage(language?: string) {
  if (!language) {
    return undefined;
  }

  const normalized = language.toLowerCase();
  if (normalized === 'js' || normalized === 'jsx') {
    return 'javascript';
  }

  if (normalized === 'ts' || normalized === 'tsx') {
    return 'typescript';
  }

  if (normalized === 'yml') {
    return 'yaml';
  }

  if (normalized === 'sh') {
    return 'bash';
  }

  if (normalized === 'shell' || normalized === 'zsh') {
    return 'bash';
  }

  if (normalized === 'py') {
    return 'python';
  }

  if (normalized === 'md') {
    return 'markdown';
  }

  if (normalized === 'ps1' || normalized === 'pwsh') {
    return 'powershell';
  }

  if (normalized === 'c#' || normalized === 'cs' || normalized === 'csharp') {
    return 'csharp';
  }

  if (
    normalized === 'c++' ||
    normalized === 'cc' ||
    normalized === 'cpp' ||
    normalized === 'cxx' ||
    normalized === 'hpp' ||
    normalized === 'h'
  ) {
    return 'cpp';
  }

  return normalized;
}

function pushPlain(tokens: Token[], value: string) {
  if (!value) {
    return;
  }

  const previousToken = tokens[tokens.length - 1];
  if (previousToken && !previousToken.className) {
    previousToken.value += value;
  } else {
    tokens.push({ value });
  }
}

function tokenizeWithPatterns(
  source: string,
  patterns: Array<{ className: string; regex: RegExp }>
) {
  const tokens: Token[] = [];
  let cursor = 0;

  while (cursor < source.length) {
    let matched = false;

    for (const pattern of patterns) {
      pattern.regex.lastIndex = cursor;
      const match = pattern.regex.exec(source);

      if (!match || match.index !== cursor) {
        continue;
      }

      tokens.push({
        className: pattern.className,
        value: match[0]
      });
      cursor += match[0].length;
      matched = true;
      break;
    }

    if (!matched) {
      pushPlain(tokens, source[cursor]);
      cursor += 1;
    }
  }

  return tokens;
}

function tokenizeJavascript(source: string) {
  return tokenizeWithPatterns(source, [
    { className: 'code-token-comment', regex: /\/\/[^\n]*/gy },
    { className: 'code-token-comment', regex: /\/\*[\s\S]*?\*\//gy },
    { className: 'code-token-string', regex: /"(?:\\.|[^"\\])*"/gy },
    { className: 'code-token-string', regex: /'(?:\\.|[^'\\])*'/gy },
    { className: 'code-token-string', regex: /`(?:\\.|[^`\\])*`/gy },
    {
      className: 'code-token-keyword',
      regex: /\b(?:await|break|case|catch|class|const|continue|default|delete|else|export|extends|false|finally|for|from|function|if|import|in|let|new|null|return|static|super|switch|this|throw|true|try|typeof|undefined|var|while|with|yield)\b/gy
    },
    {
      className: 'code-token-class-name',
      regex: /\b[A-Z][A-Za-z0-9_]*\b(?=\s*(?:extends\b|\{|\())/gy
    },
    {
      className: 'code-token-function',
      regex: /\b[A-Za-z_$][A-Za-z0-9_$]*\b(?=\s*\()/gy
    },
    {
      className: 'code-token-property',
      regex: /\b[A-Za-z_$][A-Za-z0-9_$]*\b(?=\s*:)|(?<=\.)[A-Za-z_$][A-Za-z0-9_$]*\b/gy
    },
    {
      className: 'code-token-variable',
      regex: /\b[A-Za-z_$][A-Za-z0-9_$]*\b(?=\s*=)|\b[A-Za-z_$][A-Za-z0-9_$]*\b(?=\s*[),;])/gy
    },
    { className: 'code-token-number', regex: /\b\d+(?:\.\d+)?\b/gy },
    { className: 'code-token-operator', regex: /=>|===|!==|==|!=|<=|>=|&&|\|\||\?\.|[=+\-*/%<>!?:]/gy },
    { className: 'code-token-punctuation', regex: /[()[\]{},.;]/gy }
  ]);
}

function tokenizeJson(source: string) {
  return tokenizeWithPatterns(source, [
    { className: 'code-token-string', regex: /"(?:\\.|[^"\\])*"(?=\s*:)/gy },
    { className: 'code-token-string', regex: /"(?:\\.|[^"\\])*"/gy },
    { className: 'code-token-number', regex: /\b-?\d+(?:\.\d+)?\b/gy },
    { className: 'code-token-keyword', regex: /\b(?:true|false|null)\b/gy },
    { className: 'code-token-punctuation', regex: /[()[\]{},:]/gy }
  ]);
}

function tokenizePython(source: string) {
  return tokenizeWithPatterns(source, [
    { className: 'code-token-comment', regex: /#[^\n]*/gy },
    { className: 'code-token-string', regex: /"""[\s\S]*?"""/gy },
    { className: 'code-token-string', regex: /'''[\s\S]*?'''/gy },
    { className: 'code-token-string', regex: /"(?:\\.|[^"\\])*"/gy },
    { className: 'code-token-string', regex: /'(?:\\.|[^'\\])*'/gy },
    {
      className: 'code-token-keyword',
      regex: /\b(?:and|as|assert|async|await|break|class|continue|def|del|elif|else|except|False|finally|for|from|if|import|in|is|lambda|None|nonlocal|not|or|pass|raise|return|True|try|while|with|yield)\b/gy
    },
    { className: 'code-token-number', regex: /\b\d+(?:\.\d+)?\b/gy },
    { className: 'code-token-operator', regex: /\*\*|\/\/|==|!=|<=|>=|:=|[=+\-*/%<>:]/gy },
    { className: 'code-token-punctuation', regex: /[()[\]{},.;]/gy }
  ]);
}

function tokenizeBash(source: string) {
  return tokenizeWithPatterns(source, [
    { className: 'code-token-comment', regex: /#[^\n]*/gy },
    { className: 'code-token-string', regex: /"(?:\\.|[^"\\])*"/gy },
    { className: 'code-token-string', regex: /'(?:\\.|[^'\\])*'/gy },
    {
      className: 'code-token-command',
      regex: /(?:^|(?<=\n)|(?<=&&)|(?<=\|\|)|(?<=;))[ \t]*(?:sudo[ \t]+)?[A-Za-z_./][A-Za-z0-9_./-]*/gy
    },
    { className: 'code-token-option', regex: /(?:^|(?<=\s))--?[A-Za-z0-9][A-Za-z0-9-]*/gy },
    {
      className: 'code-token-keyword',
      regex: /\b(?:if|then|else|elif|fi|for|do|done|while|case|esac|function|in|select|until|time)\b/gy
    },
    { className: 'code-token-number', regex: /\b\d+\b/gy },
    { className: 'code-token-variable', regex: /\$\{[^}]+\}|\$[A-Za-z_][A-Za-z0-9_]*/gy },
    { className: 'code-token-operator', regex: /\|\||&&|<<-?|>>|[|&<>!=]/gy },
    { className: 'code-token-punctuation', regex: /[()[\]{},.;]/gy }
  ]);
}

function tokenizeYaml(source: string) {
  return tokenizeWithPatterns(source, [
    { className: 'code-token-comment', regex: /#[^\n]*/gy },
    { className: 'code-token-string', regex: /"(?:\\.|[^"\\])*"/gy },
    { className: 'code-token-string', regex: /'(?:\\.|[^'\\])*'/gy },
    { className: 'code-token-keyword', regex: /^[ \t-]*[A-Za-z0-9_.-]+(?=\s*:)/gmy },
    { className: 'code-token-number', regex: /\b\d+(?:\.\d+)?\b/gy },
    { className: 'code-token-keyword', regex: /\b(?:true|false|null|yes|no|on|off)\b/gy },
    { className: 'code-token-operator', regex: /:/gy },
    { className: 'code-token-punctuation', regex: /[-[\]{},]/gy }
  ]);
}

function tokenizeCmd(source: string) {
  return tokenizeWithPatterns(source, [
    { className: 'code-token-comment', regex: /(?:^|(?<=\n))[ \t]*REM[^\n]*/gimy },
    { className: 'code-token-comment', regex: /::[^\n]*/gy },
    { className: 'code-token-string', regex: /"(?:\\.|[^"\\])*"/gy },
    {
      className: 'code-token-command',
      regex: /(?:^|(?<=\n)|(?<=&&)|(?<=\|\|)|(?<=&))[ \t]*[A-Za-z_./][A-Za-z0-9_./-]*/gy
    },
    { className: 'code-token-option', regex: /(?:^|(?<=\s))\/[A-Za-z0-9?_-]+/gy },
    {
      className: 'code-token-keyword',
      regex: /\b(?:if|else|for|in|do|goto|call|set|setlocal|endlocal|exist|not|defined|errorlevel)\b/giy
    },
    { className: 'code-token-variable', regex: /%[^%\n]+%|![^!\n]+!/gy },
    { className: 'code-token-number', regex: /\b\d+\b/gy },
    { className: 'code-token-operator', regex: /\|\||&&|[|&<>!=]/gy },
    { className: 'code-token-punctuation', regex: /[()[\]{},.;]/gy }
  ]);
}

function tokenizePowershell(source: string) {
  return tokenizeWithPatterns(source, [
    { className: 'code-token-comment', regex: /#[^\n]*/gy },
    { className: 'code-token-string', regex: /"(?:\\.|[^"\\])*"/gy },
    { className: 'code-token-string', regex: /'(?:\\.|[^'\\])*'/gy },
    {
      className: 'code-token-command',
      regex: /(?:^|(?<=\n)|(?<=\|)|(?<=;))[ \t]*[A-Za-z_][A-Za-z0-9_.-]*(?:-[A-Za-z_][A-Za-z0-9_.-]*)?/gy
    },
    { className: 'code-token-option', regex: /(?:^|(?<=\s))-[A-Za-z][A-Za-z0-9-]*/gy },
    {
      className: 'code-token-keyword',
      regex: /\b(?:if|else|elseif|foreach|for|while|do|switch|function|param|return|trap|try|catch|finally|begin|process|end|in)\b/giy
    },
    { className: 'code-token-variable', regex: /\$[A-Za-z_?][A-Za-z0-9_:?]*/gy },
    { className: 'code-token-number', regex: /\b\d+(?:\.\d+)?\b/gy },
    { className: 'code-token-operator', regex: /-eq|-ne|-gt|-lt|-ge|-le|-like|-match|-notmatch|-and|-or|-not|\|\||&&|[|=<>]/gy },
    { className: 'code-token-punctuation', regex: /[()[\]{},.;]/gy }
  ]);
}

function tokenizeHtml(source: string) {
  return tokenizeWithPatterns(source, [
    { className: 'code-token-comment', regex: /<!--[\s\S]*?-->/gy },
    { className: 'code-token-keyword', regex: /<\/?[A-Za-z][A-Za-z0-9-]*/gy },
    { className: 'code-token-string', regex: /"(?:\\.|[^"\\])*"/gy },
    { className: 'code-token-string', regex: /'(?:\\.|[^'\\])*'/gy },
    { className: 'code-token-operator', regex: /=/gy },
    { className: 'code-token-punctuation', regex: /\/?>/gy }
  ]);
}

function tokenizeCss(source: string) {
  return tokenizeWithPatterns(source, [
    { className: 'code-token-comment', regex: /\/\*[\s\S]*?\*\//gy },
    { className: 'code-token-keyword', regex: /@[A-Za-z-]+/gy },
    { className: 'code-token-string', regex: /"(?:\\.|[^"\\])*"/gy },
    { className: 'code-token-string', regex: /'(?:\\.|[^'\\])*'/gy },
    { className: 'code-token-number', regex: /\b\d+(?:\.\d+)?(?:px|rem|em|vh|vw|%|s|ms|deg)?\b/gy },
    { className: 'code-token-keyword', regex: /#[A-Fa-f0-9]{3,8}\b/gy },
    { className: 'code-token-keyword', regex: /(?<![.#@])\b[A-Za-z-]+(?=\s*:)/gy },
    { className: 'code-token-operator', regex: /:/gy },
    { className: 'code-token-punctuation', regex: /[{}();,.]/gy }
  ]);
}

function tokenizeSql(source: string) {
  return tokenizeWithPatterns(source, [
    { className: 'code-token-comment', regex: /--[^\n]*/gy },
    { className: 'code-token-comment', regex: /\/\*[\s\S]*?\*\//gy },
    { className: 'code-token-string', regex: /'(?:''|[^'])*'/gy },
    {
      className: 'code-token-keyword',
      regex: /\b(?:SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|GROUP|BY|ORDER|HAVING|LIMIT|OFFSET|AS|AND|OR|NOT|NULL|IS|IN|LIKE|CREATE|TABLE|ALTER|DROP|DISTINCT)\b/gy
    },
    { className: 'code-token-number', regex: /\b\d+(?:\.\d+)?\b/gy },
    { className: 'code-token-operator', regex: /<>|!=|<=|>=|==|=|<|>|\*|\+|-|\//gy },
    { className: 'code-token-punctuation', regex: /[(),.;]/gy }
  ]);
}

function tokenizeCpp(source: string) {
  return tokenizeWithPatterns(source, [
    { className: 'code-token-comment', regex: /\/\/[^\n]*/gy },
    { className: 'code-token-comment', regex: /\/\*[\s\S]*?\*\//gy },
    { className: 'code-token-string', regex: /"(?:\\.|[^"\\])*"/gy },
    { className: 'code-token-string', regex: /'(?:\\.|[^'\\])*'/gy },
    { className: 'code-token-keyword', regex: /#[A-Za-z_][A-Za-z0-9_]*/gy },
    {
      className: 'code-token-keyword',
      regex: /\b(?:alignas|alignof|asm|auto|bool|break|case|catch|char|char8_t|char16_t|char32_t|class|const|consteval|constexpr|constinit|const_cast|continue|co_await|co_return|co_yield|decltype|default|delete|do|double|dynamic_cast|else|enum|explicit|export|extern|false|final|float|for|friend|goto|if|inline|int|long|mutable|namespace|new|noexcept|nullptr|operator|override|private|protected|public|register|reinterpret_cast|requires|return|short|signed|sizeof|static|static_assert|static_cast|struct|switch|template|this|thread_local|throw|true|try|typedef|typeid|typename|union|unsigned|using|virtual|void|volatile|while)\b/gy
    },
    { className: 'code-token-function', regex: /\b[A-Za-z_][A-Za-z0-9_]*(?=\s*\()/gy },
    {
      className: 'code-token-variable',
      regex: /\b[A-Za-z_][A-Za-z0-9_]*\b(?=\s*(?:=|;|,|\)|\]))/gy
    },
    {
      className: 'code-token-class-name',
      regex: /\b(?:[A-Z][A-Za-z0-9_]*|[a-z_][A-Za-z0-9_]*::[A-Za-z_][A-Za-z0-9_]*)\b/gy
    },
    { className: 'code-token-number', regex: /\b\d+(?:\.\d+)?(?:[uUlLfF]+)?\b/gy },
    { className: 'code-token-operator', regex: /::|->\*|->|<<=|>>=|<<|>>|<=|>=|==|!=|&&|\|\||\+\+|--|[=+\-*/%&|^~!<>?:]/gy },
    { className: 'code-token-punctuation', regex: /[()[\]{},.;#]/gy }
  ]);
}

function tokenizeCsharp(source: string) {
  return tokenizeWithPatterns(source, [
    { className: 'code-token-comment', regex: /\/\/[^\n]*/gy },
    { className: 'code-token-comment', regex: /\/\*[\s\S]*?\*\//gy },
    { className: 'code-token-string', regex: /@?"(?:\"\"|\\.|[^"\\])*"/gy },
    { className: 'code-token-string', regex: /'(?:\\.|[^'\\])'/gy },
    { className: 'code-token-attribute', regex: /\[[A-Za-z_][A-Za-z0-9_]*(?:\([^()\]]*\))?\]/gy },
    {
      className: 'code-token-keyword',
      regex: /\b(?:abstract|as|async|await|base|bool|break|byte|case|catch|char|checked|class|const|continue|decimal|default|delegate|do|double|else|enum|event|explicit|extern|false|finally|fixed|float|for|foreach|get|goto|if|implicit|in|int|interface|internal|is|lock|long|namespace|new|null|object|operator|out|override|params|private|protected|public|readonly|record|ref|required|return|sbyte|sealed|set|short|sizeof|stackalloc|static|string|struct|switch|this|throw|true|try|typeof|uint|ulong|unchecked|unsafe|ushort|using|virtual|void|volatile|while)\b/gy
    },
    { className: 'code-token-function', regex: /\b[A-Za-z_][A-Za-z0-9_]*(?=\s*\()/gy },
    {
      className: 'code-token-property',
      regex: /\b[A-Z][A-Za-z0-9_]*\b(?=\s*\{\s*get\b)|\b[A-Z][A-Za-z0-9_]*\b(?=\s*=>)/gy
    },
    {
      className: 'code-token-class-name',
      regex: /\b(?:[A-Z][A-Za-z0-9_]*)(?=\s*(?:<|[.;,)\]}]))|\b(?:[A-Z][A-Za-z0-9_]*)\b/gy
    },
    {
      className: 'code-token-variable',
      regex: /\b[A-Za-z_][A-Za-z0-9_]*\b(?=\s*(?:=|;|,|\)|\]))/gy
    },
    { className: 'code-token-number', regex: /\b\d+(?:\.\d+)?(?:[dDfFmMuUlL]+)?\b/gy },
    { className: 'code-token-operator', regex: /=>|\?\?=?|::|\.|\?\.|<=|>=|==|!=|&&|\|\||\+\+|--|[=+\-*/%&|^~!<>?:]/gy },
    { className: 'code-token-punctuation', regex: /[()[\]{},;]/gy }
  ]);
}

function tokenizeIni(source: string) {
  const lines = source.split('\n');
  const tokens: Token[] = [];

  lines.forEach((line, index) => {
    const commentMatch = line.match(/^[ \t]*[;#].*$/);
    const sectionMatch = line.match(/^[ \t]*(\[[^\]\n]+\])[ \t]*$/);
    const assignmentMatch = line.match(/^([ \t]*)([A-Za-z0-9_.-]+)([ \t]*[=:][ \t]*)(.*)$/);

    if (commentMatch) {
      tokens.push({ className: 'code-token-comment', value: line });
    } else if (sectionMatch) {
      const leadingWhitespace = line.slice(0, line.indexOf(sectionMatch[1]));
      pushPlain(tokens, leadingWhitespace);
      tokens.push({ className: 'code-token-section', value: sectionMatch[1] });
      pushPlain(tokens, line.slice(leadingWhitespace.length + sectionMatch[1].length));
    } else if (assignmentMatch) {
      const [, leadingWhitespace, key, separator, value] = assignmentMatch;
      pushPlain(tokens, leadingWhitespace);
      tokens.push({ className: 'code-token-keyword', value: key });
      tokens.push({ className: 'code-token-operator', value: separator });
      if (value) {
        tokens.push({ className: 'code-token-string', value });
      }
    } else {
      tokens.push({ value: line });
    }

    if (index < lines.length - 1) {
      tokens.push({ value: '\n' });
    }
  });

  return tokens;
}

function tokenizeDiff(source: string) {
  const lines = source.split('\n');
  const tokens: Token[] = [];

  lines.forEach((line, index) => {
    if (/^(?:diff|index) /.test(line) || /^@@/.test(line)) {
      tokens.push({ className: 'code-token-keyword', value: line });
    } else if (/^\+/.test(line)) {
      tokens.push({ className: 'code-token-string', value: line });
    } else if (/^-/.test(line)) {
      tokens.push({ className: 'code-token-comment', value: line });
    } else {
      tokens.push({ value: line });
    }

    if (index < lines.length - 1) {
      tokens.push({ value: '\n' });
    }
  });

  return tokens;
}

function tokenizeMarkdown(source: string) {
  const lines = source.split('\n');
  const tokens: Token[] = [];

  lines.forEach((line, index) => {
    if (/^\s{0,3}#{1,6}\s/.test(line)) {
      tokens.push({ className: 'code-token-keyword', value: line });
    } else if (/^\s*>\s?/.test(line)) {
      tokens.push({ className: 'code-token-comment', value: line });
    } else if (/^\s*[-*+]\s/.test(line) || /^\s*\d+\.\s/.test(line)) {
      tokens.push({ className: 'code-token-operator', value: line });
    } else if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      tokens.push({ className: 'code-token-punctuation', value: line });
    } else {
      const inlineTokens = tokenizeWithPatterns(line, [
        { className: 'code-token-string', regex: /`[^`]+`/gy },
        { className: 'code-token-keyword', regex: /\*\*[^*]+\*\*/gy },
        { className: 'code-token-operator', regex: /\[[^\]]+\]\([^)]+\)/gy }
      ]);
      tokens.push(...inlineTokens);
    }

    if (index < lines.length - 1) {
      tokens.push({ value: '\n' });
    }
  });

  return tokens;
}

function tokenize(source: string, language?: string) {
  switch (normalizeCodeLanguage(language)) {
    case 'javascript':
    case 'typescript':
      return tokenizeJavascript(source);
    case 'python':
      return tokenizePython(source);
    case 'bash':
      return tokenizeBash(source);
    case 'json':
      return tokenizeJson(source);
    case 'cmd':
      return tokenizeCmd(source);
    case 'powershell':
      return tokenizePowershell(source);
    case 'yaml':
      return tokenizeYaml(source);
    case 'html':
      return tokenizeHtml(source);
    case 'css':
      return tokenizeCss(source);
    case 'sql':
      return tokenizeSql(source);
    case 'csharp':
      return tokenizeCsharp(source);
    case 'cpp':
      return tokenizeCpp(source);
    case 'ini':
      return tokenizeIni(source);
    case 'diff':
      return tokenizeDiff(source);
    case 'markdown':
      return tokenizeMarkdown(source);
    default:
      return [{ value: source }];
  }
}

function renderTokens(tokens: Token[]): ReactNode[] {
  return tokens.map((token, index) =>
    token.className ? (
      <span key={`${token.className}-${index}`} className={token.className}>
        {token.value}
      </span>
    ) : (
      <span key={`plain-${index}`}>{token.value}</span>
    )
  );
}

export default function CodeBlock({ language, source }: CodeBlockProps) {
  const normalizedLanguage = normalizeCodeLanguage(language);
  const label = normalizedLanguage ?? 'text';
  const contentClassName =
    normalizedLanguage === undefined || normalizedLanguage === 'text'
      ? 'code-block-content code-block-content-compact'
      : 'code-block-content';
  const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle');
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    await navigator.clipboard.writeText(source);
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    setCopyState('copied');
    resetTimerRef.current = window.setTimeout(() => {
      setCopyState('idle');
      resetTimerRef.current = null;
    }, 1500);
  }

  return (
    <div className="code-block-card" data-testid="code-block">
      <div className="code-block-header code-block-header-compact">
        <span
          className="code-block-language code-block-language-compact"
          data-testid="code-block-language"
        >
          {label}
        </span>
        <button
          type="button"
          className={`code-block-copy-button code-block-copy-button-fixed${copyState === 'copied' ? ' code-block-copy-button-copied' : ''}`}
          aria-label="Copy code"
          onClick={() => {
            void handleCopy();
          }}
        >
          {copyState === 'copied' ? '✓' : 'Copy'}
        </button>
      </div>
      <pre className="code-block">
        <code className={contentClassName}>{renderTokens(tokenize(source, normalizedLanguage))}</code>
      </pre>
    </div>
  );
}
