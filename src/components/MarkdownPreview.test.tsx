import { act, fireEvent, render, screen } from '@testing-library/react';
import MarkdownPreview from './MarkdownPreview';
import '../styles.css';

beforeEach(() => {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: vi.fn().mockResolvedValue(undefined)
    }
  });
});

test('renders plain markdown heading and paragraph content', () => {
  render(<MarkdownPreview source={'# Title\n\nHello'} />);
  expect(screen.getByRole('heading', { name: 'Title' })).toBeInTheDocument();
  expect(screen.getByText('Hello')).toBeInTheDocument();
});

test('renders a divider directly below top-level headings', () => {
  render(<MarkdownPreview source={'# Skills\n\nBody'} />);

  const heading = screen.getByRole('heading', { name: 'Skills' });
  const divider = document.querySelector('.markdown-heading-divider');

  expect(heading).toBeInTheDocument();
  expect(heading).toHaveClass('markdown-heading-title');
  expect(divider).toBeInTheDocument();
});

test('renders GFM tables and task lists', () => {
  render(
    <MarkdownPreview
      source={'- [x] done\n\n| A | B |\n| - | - |\n| 1 | 2 |'}
    />
  );
  expect(screen.getByRole('checkbox')).toBeChecked();
  expect(screen.getByRole('table')).toBeInTheDocument();
});

test('renders inline code with dedicated inline styling hook', () => {
  render(
    <MarkdownPreview
      source={'- `<HARD-GATE>`: no implementation skills\n- Graphviz with `writing-plans` terminal state'}
    />
  );

  const inlineCodes = Array.from(document.querySelectorAll('li code'));

  expect(inlineCodes).toHaveLength(2);
  expect(inlineCodes[0]).toHaveClass('inline-code');
  expect(inlineCodes[0]).toHaveTextContent('<HARD-GATE>');
  expect(screen.queryByTestId('code-block')).not.toBeInTheDocument();
});

test('renders inline and display math expressions', () => {
  const { container } = render(
    <MarkdownPreview
      source={`Inline equation: $E = mc^2$

Display equations:

$$\\frac{\\partial f}{\\partial x} = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}$$

$$\\sum_{i=1}^{n} i^2 = \\frac{n(n+1)(2n+1)}{6}$$`}
    />
  );

  expect(container.querySelector('.katex')).toBeInTheDocument();
  expect(container.querySelectorAll('.katex-display')).toHaveLength(2);
  expect(screen.getByText('Inline equation:')).toBeInTheDocument();
  expect(screen.getByText('Display equations:')).toBeInTheDocument();
});

test('renders raw html inline content', () => {
  const { container } = render(
    <MarkdownPreview
      source={'Press <span data-testid="raw-inline">Ctrl</span> + <strong>Bold</strong>'}
    />
  );

  expect(screen.getByTestId('raw-inline')).toHaveTextContent('Ctrl');
  expect(container.querySelector('strong')).toHaveTextContent('Bold');
});

test('styles kbd elements as keyboard keys', () => {
  render(
    <MarkdownPreview
      source={'Press <kbd>Ctrl</kbd> + <kbd>B</kbd> for bold text.'}
    />
  );

  const key = screen.getByText('Ctrl');

  expect(key.tagName).toBe('KBD');
  expect(key).toHaveClass('markdown-kbd');
});

test('styles blockquotes in markdown preview', () => {
  render(
    <MarkdownPreview
      source={'Quote someone famous:\n> "The best way to predict the future is to invent it." - Alan Kay'}
    />
  );

  const quote = screen.getByText(/The best way to predict the future/).closest('blockquote');

  expect(quote).toBeInTheDocument();
  expect(quote).toHaveClass('markdown-blockquote');
});

test('renders hex color text with a preview swatch outside inline code', () => {
  const { container } = render(
    <MarkdownPreview
      source={'Primary color #000000 and code `#ffffff` should stay plain.'}
    />
  );

  const swatches = container.querySelectorAll('.markdown-color-swatch');

  expect(screen.getByText(/Primary color/)).toHaveTextContent('#000000');
  expect(swatches).toHaveLength(1);
  expect(swatches[0]).toHaveAttribute('data-color', '#000000');
  expect(screen.getByText('#ffffff').closest('code')).toHaveClass('inline-code');
});

test('keeps ordered list markers on the same line as the list item text', () => {
  const { container } = render(
    <MarkdownPreview
      source={'1. **brainstorming** - Activates before writing code.\n\n2. **using-git-worktrees** - Activates after design approval.'}
    />
  );

  expect(container.querySelector('li > p')).toBeNull();
  expect(screen.getByRole('list')).toBeInTheDocument();
});

test('routes mermaid and dlgraph fenced blocks into diagram containers', () => {
  render(
    <MarkdownPreview
      source={
        '```mermaid\ngraph TD\nA-->B\n```\n\n```dlgraph\nnode A\nnode B\nA -> B\n```'
      }
    />
  );

  expect(screen.getAllByTestId('diagram-block')).toHaveLength(2);
  expect(screen.getByText('mermaid')).toBeInTheDocument();
  expect(screen.getByText('dlgraph')).toBeInTheDocument();
});

test('routes dot fenced blocks into the diagram renderer path', () => {
  render(
    <MarkdownPreview
      source={'```dot\ndigraph flow {\n  A -> B;\n}\n```'}
    />
  );

  expect(screen.getByTestId('diagram-block')).toBeInTheDocument();
  expect(screen.getByText('dot')).toBeInTheDocument();
});

test('renders top-level yaml frontmatter as a metadata table', () => {
  render(
    <MarkdownPreview
      source={`---
title: Hello World
date: 2013/7/13 20:46:25
---

# Heading`}
    />
  );

  expect(screen.getByTestId('frontmatter-table')).toBeInTheDocument();
  expect(screen.getByRole('rowheader', { name: 'title' })).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: 'Hello World' })).toBeInTheDocument();
  expect(screen.getByRole('rowheader', { name: 'date' })).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: '2013/7/13 20:46:25' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Heading' })).toBeInTheDocument();
});

test('falls back to normal markdown when frontmatter is invalid', () => {
  render(
    <MarkdownPreview
      source={`---
title Hello World
---

Body`}
    />
  );

  expect(screen.queryByTestId('frontmatter-table')).not.toBeInTheDocument();
  expect(screen.getByText('title Hello World')).toBeInTheDocument();
  expect(screen.getByText('Body')).toBeInTheDocument();
});

test('renders hex color swatches inside frontmatter values', () => {
  const { container } = render(
    <MarkdownPreview
      source={`---
accent: #000000
---

Body`}
    />
  );

  const frontmatterTable = screen.getByTestId('frontmatter-table');
  const swatches = frontmatterTable.querySelectorAll('.markdown-color-swatch');

  expect(frontmatterTable).toHaveTextContent('#000000');
  expect(swatches).toHaveLength(1);
  expect(swatches[0]).toHaveAttribute('data-color', '#000000');
  expect(container.querySelector('.markdown-preview')).toHaveTextContent('Body');
});

test('renders markdown fenced blocks as source code blocks', () => {
  render(
    <MarkdownPreview
      source={`\`\`\`markdown
# [Feature Name] Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** [One sentence describing what this builds]

---
\`\`\``}
    />
  );

  const codeBlock = screen.getByTestId('code-block');
  expect(codeBlock.tagName).toBe('DIV');
  expect(screen.getByTestId('code-block-language')).toHaveTextContent('markdown');
  expect(codeBlock).toHaveTextContent('# [Feature Name] Implementation Plan');
  expect(codeBlock).toHaveTextContent('**Goal:** [One sentence describing what this builds]');
});

test('renders javascript fenced blocks with a language badge and formatted code card', () => {
  render(
    <MarkdownPreview
      source={`\`\`\`javascript
class SlideBuilder {
  addImage(config) {
    const rotate = config.rotate;
    return this.output.imagePath;
  }
}
\`\`\``}
    />
  );

  expect(screen.getByTestId('code-block-language')).toHaveTextContent('javascript');
  expect(screen.getByTestId('code-block')).toHaveTextContent('class SlideBuilder');

  const classNames = Array.from(document.querySelectorAll('.code-token-class-name')).map((node) =>
    node.textContent?.trim()
  );
  const functions = Array.from(document.querySelectorAll('.code-token-function')).map((node) =>
    node.textContent?.trim()
  );
  const properties = Array.from(document.querySelectorAll('.code-token-property')).map((node) =>
    node.textContent?.trim()
  );
  const variables = Array.from(document.querySelectorAll('.code-token-variable')).map((node) =>
    node.textContent?.trim()
  );

  expect(classNames).toContain('SlideBuilder');
  expect(functions).toContain('addImage');
  expect(properties).toContain('rotate');
  expect(properties).toContain('output');
  expect(properties).toContain('imagePath');
  expect(variables).toContain('config');
});

test('uses a compact code block header height', () => {
  render(
    <MarkdownPreview
      source={`\`\`\`javascript
const value = 1;
\`\`\``}
    />
  );

  const header = document.querySelector('.code-block-header');

  expect(header).toHaveClass('code-block-header-compact');
  expect(screen.getByTestId('code-block-language')).toHaveClass('code-block-language-compact');
});

test('uses a tighter code block line height for text output', () => {
  render(
    <MarkdownPreview
      source={`\`\`\`text
tests/
├── claude-code/
│   └── test-helpers.sh
\`\`\``}
    />
  );

  const codeBlockContent = document.querySelector('.code-block-content');

  expect(codeBlockContent).toHaveClass('code-block-content-compact');
});

test('copies fenced code block source from the header button', async () => {
  vi.useFakeTimers();
  render(
    <MarkdownPreview
      source={`\`\`\`javascript
const value = 1;
\`\`\``}
    />
  );

  const copyButton = screen.getByRole('button', { name: 'Copy code' });

  await act(async () => {
    fireEvent.click(copyButton);
    await Promise.resolve();
  });

  expect(navigator.clipboard.writeText).toHaveBeenCalledWith('const value = 1;');
  expect(copyButton).toHaveTextContent('✓');

  act(() => {
    vi.advanceTimersByTime(1500);
  });

  expect(copyButton).toHaveTextContent('Copy');
  vi.useRealTimers();
});

test('keeps the copy button width stable across copy states', async () => {
  vi.useFakeTimers();
  render(
    <MarkdownPreview
      source={`\`\`\`javascript
const value = 1;
\`\`\``}
    />
  );

  const copyButton = screen.getByRole('button', { name: 'Copy code' });

  expect(copyButton).toHaveClass('code-block-copy-button-fixed');

  await act(async () => {
    fireEvent.click(copyButton);
    await Promise.resolve();
  });

  expect(copyButton).toHaveTextContent('✓');
  expect(copyButton).toHaveClass('code-block-copy-button-fixed');
  vi.useRealTimers();
});

test('renders python fenced blocks with syntax highlighting', () => {
  render(
    <MarkdownPreview
      source={`\`\`\`python
def greet(name):
    # Say hello
    return f"Hello, {name}"
\`\`\``}
    />
  );

  expect(screen.getByTestId('code-block-language')).toHaveTextContent('python');
  expect(document.querySelector('.code-token-keyword')?.textContent).toContain('def');
  expect(document.querySelector('.code-token-comment')?.textContent).toContain('# Say hello');
});

test('renders bash aliases with syntax highlighting', () => {
  render(
    <MarkdownPreview
      source={`\`\`\`sh
if [ -f ".env" ]; then
  echo "$HOME"
fi
\`\`\``}
    />
  );

  expect(screen.getByTestId('code-block-language')).toHaveTextContent('bash');
  const highlightedWords = Array.from(
    document.querySelectorAll('.code-token-keyword, .code-token-command')
  ).map((node) =>
    node.textContent?.trim()
  );
  expect(highlightedWords).toContain('if');
  expect(screen.getByTestId('code-block')).toHaveTextContent('$HOME');
});

test('highlights bash commands and options separately', () => {
  render(
    <MarkdownPreview
      source={`\`\`\`bash
mkdir -p dist/tmp
rm -rf dist/tmp
\`\`\``}
    />
  );

  const commands = Array.from(document.querySelectorAll('.code-token-command')).map((node) =>
    node.textContent?.trim()
  );
  const options = Array.from(document.querySelectorAll('.code-token-option')).map((node) =>
    node.textContent?.trim()
  );

  expect(commands).toContain('mkdir');
  expect(commands).toContain('rm');
  expect(options).toContain('-p');
  expect(options).toContain('-rf');
});

test('highlights cmd commands, switches, and variables', () => {
  render(
    <MarkdownPreview
      source={`\`\`\`cmd
mkdir /p build\\tmp
echo %USERPROFILE%
\`\`\``}
    />
  );

  expect(screen.getByTestId('code-block-language')).toHaveTextContent('cmd');
  const commands = Array.from(document.querySelectorAll('.code-token-command')).map((node) =>
    node.textContent?.trim()
  );
  const options = Array.from(document.querySelectorAll('.code-token-option')).map((node) =>
    node.textContent?.trim()
  );
  const variables = Array.from(document.querySelectorAll('.code-token-variable')).map((node) =>
    node.textContent?.trim()
  );

  expect(commands).toContain('mkdir');
  expect(commands).toContain('echo');
  expect(options).toContain('/p');
  expect(variables).toContain('%USERPROFILE%');
});

test('highlights powershell commands, parameters, and variables', () => {
  render(
    <MarkdownPreview
      source={`\`\`\`pwsh
New-Item -ItemType Directory -Path $HOME/tmp
Get-ChildItem -Force
\`\`\``}
    />
  );

  expect(screen.getByTestId('code-block-language')).toHaveTextContent('powershell');
  const commands = Array.from(document.querySelectorAll('.code-token-command')).map((node) =>
    node.textContent?.trim()
  );
  const options = Array.from(document.querySelectorAll('.code-token-option')).map((node) =>
    node.textContent?.trim()
  );
  const variables = Array.from(document.querySelectorAll('.code-token-variable')).map((node) =>
    node.textContent?.trim()
  );

  expect(commands).toContain('New-Item');
  expect(commands).toContain('Get-ChildItem');
  expect(options).toContain('-ItemType');
  expect(options).toContain('-Force');
  expect(variables).toContain('$HOME');
});

test('highlights ini sections, keys, values, and comments', () => {
  render(
    <MarkdownPreview
      source={`\`\`\`ini
; app settings
[server]
host = localhost
port=8080
\`\`\``}
    />
  );

  expect(screen.getByTestId('code-block-language')).toHaveTextContent('ini');

  const comments = Array.from(document.querySelectorAll('.code-token-comment')).map((node) =>
    node.textContent?.trim()
  );
  const sections = Array.from(document.querySelectorAll('.code-token-section')).map((node) =>
    node.textContent?.trim()
  );
  const keywords = Array.from(document.querySelectorAll('.code-token-keyword')).map((node) =>
    node.textContent?.trim()
  );
  const operators = Array.from(document.querySelectorAll('.code-token-operator')).map((node) =>
    node.textContent?.trim()
  );
  const strings = Array.from(document.querySelectorAll('.code-token-string')).map((node) =>
    node.textContent?.trim()
  );

  expect(comments).toContain('; app settings');
  expect(sections).toContain('[server]');
  expect(keywords).toContain('host');
  expect(keywords).toContain('port');
  expect(operators).toContain('=');
  expect(strings).toContain('localhost');
  expect(strings).toContain('8080');
});

test('highlights c++ aliases with syntax highlighting', () => {
  render(
    <MarkdownPreview
      source={`\`\`\`c++
#include <iostream>

int main() {
  // Print a value
  const int value = 42;
  if (value >= 0) {
    std::cout << "ok" << std::endl;
  }
  return 0;
}
\`\`\``}
    />
  );

  expect(screen.getByTestId('code-block-language')).toHaveTextContent('cpp');

  const comments = Array.from(document.querySelectorAll('.code-token-comment')).map((node) =>
    node.textContent?.trim()
  );
  const keywords = Array.from(document.querySelectorAll('.code-token-keyword')).map((node) =>
    node.textContent?.trim()
  );
  const classNames = Array.from(document.querySelectorAll('.code-token-class-name')).map((node) =>
    node.textContent?.trim()
  );
  const functions = Array.from(document.querySelectorAll('.code-token-function')).map((node) =>
    node.textContent?.trim()
  );
  const variables = Array.from(document.querySelectorAll('.code-token-variable')).map((node) =>
    node.textContent?.trim()
  );
  const numbers = Array.from(document.querySelectorAll('.code-token-number')).map((node) =>
    node.textContent?.trim()
  );
  const operators = Array.from(document.querySelectorAll('.code-token-operator')).map((node) =>
    node.textContent?.trim()
  );

  expect(comments).toContain('// Print a value');
  expect(keywords).toContain('int');
  expect(keywords).toContain('const');
  expect(keywords).toContain('if');
  expect(classNames).toContain('std::cout');
  expect(functions).toContain('main');
  expect(variables).toContain('value');
  expect(numbers).toContain('42');
  expect(operators).toContain('>=');
  expect(operators).toContain('<<');
});

test('distinguishes cpp class, function, and variable identifiers in common unreal-style code', () => {
  render(
    <MarkdownPreview
      source={`\`\`\`cpp
class AMyGameState : public AGameStateBase
{
public:
  virtual void GetLifetimeReplicatedProps() const override;
  int32 TeamAScore = 0;
  EGamePhase CurrentPhase = EGamePhase::Warmup;
  void OnRep_GamePhase();
};
\`\`\``}
    />
  );

  const classNames = Array.from(document.querySelectorAll('.code-token-class-name')).map((node) =>
    node.textContent?.trim()
  );
  const functions = Array.from(document.querySelectorAll('.code-token-function')).map((node) =>
    node.textContent?.trim()
  );
  const variables = Array.from(document.querySelectorAll('.code-token-variable')).map((node) =>
    node.textContent?.trim()
  );

  expect(classNames).toContain('AMyGameState');
  expect(classNames).toContain('AGameStateBase');
  expect(classNames).toContain('EGamePhase');
  expect(functions).toContain('GetLifetimeReplicatedProps');
  expect(functions).toContain('OnRep_GamePhase');
  expect(variables).toContain('TeamAScore');
  expect(variables).toContain('CurrentPhase');
});

test('highlights c# aliases with attributes, generics, functions, and properties', () => {
  render(
    <MarkdownPreview
      source={`\`\`\`c#
using System.Collections.Generic;

[Serializable]
public class DemoService
{
  public List<string> Names { get; private set; } = new();

  public int Count { get; private set; }

  public async Task ExecuteAsync()
  {
    var total = Count;
    Count = Names.Count;
  }
}
\`\`\``}
    />
  );

  expect(screen.getByTestId('code-block-language')).toHaveTextContent('csharp');

  const attributes = Array.from(document.querySelectorAll('.code-token-attribute')).map((node) =>
    node.textContent?.trim()
  );
  const keywords = Array.from(document.querySelectorAll('.code-token-keyword')).map((node) =>
    node.textContent?.trim()
  );
  const classNames = Array.from(document.querySelectorAll('.code-token-class-name')).map((node) =>
    node.textContent?.trim()
  );
  const functions = Array.from(document.querySelectorAll('.code-token-function')).map((node) =>
    node.textContent?.trim()
  );
  const properties = Array.from(document.querySelectorAll('.code-token-property')).map((node) =>
    node.textContent?.trim()
  );
  const variables = Array.from(document.querySelectorAll('.code-token-variable')).map((node) =>
    node.textContent?.trim()
  );

  expect(attributes).toContain('[Serializable]');
  expect(keywords).toContain('using');
  expect(keywords).toContain('public');
  expect(keywords).toContain('async');
  expect(classNames).toContain('DemoService');
  expect(classNames).toContain('List');
  expect(classNames).toContain('Task');
  expect(functions).toContain('ExecuteAsync');
  expect(properties).toContain('Names');
  expect(properties).toContain('Count');
  expect(variables).toContain('total');
});
