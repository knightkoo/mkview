import { render, screen } from '@testing-library/react';
import MarkdownPreview from '../components/MarkdownPreview';
import * as mermaidRuntime from '../lib/mermaidRuntime';

vi.mock('../lib/mermaidRuntime', () => ({
  renderMermaidDiagram: vi.fn()
}));

test('renders prose, gfm content, valid diagrams, and fallback for invalid diagrams together', async () => {
  vi.mocked(mermaidRuntime.renderMermaidDiagram).mockResolvedValueOnce(
    '<svg><text>Mermaid</text></svg>'
  );

  render(
    <MarkdownPreview
      source={`# Demo

- [x] done

| A | B |
| - | - |
| 1 | 2 |

\`\`\`mermaid
graph TD
A-->B
\`\`\`

\`\`\`dlgraph
bad source
\`\`\``}
    />
  );

  expect(screen.getByRole('heading', { name: 'Demo' })).toBeInTheDocument();
  expect(screen.getByRole('table')).toBeInTheDocument();
  expect(screen.getByRole('checkbox')).toBeChecked();
  expect(await screen.findByTestId('mermaid-output')).toBeInTheDocument();
  expect(await screen.findByText(/unable to render dlgraph/i)).toBeInTheDocument();
});
