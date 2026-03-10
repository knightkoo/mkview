import { render, screen } from '@testing-library/react';
import MermaidBlockRenderer from './MermaidBlockRenderer';
import * as mermaidRuntime from '../lib/mermaidRuntime';

vi.mock('../lib/mermaidRuntime', () => ({
  renderMermaidDiagram: vi.fn()
}));

test('shows a fallback message when mermaid rendering fails', async () => {
  vi.mocked(mermaidRuntime.renderMermaidDiagram).mockRejectedValueOnce(
    new Error('bad mermaid source')
  );

  render(<MermaidBlockRenderer source={'bad mermaid source'} />);

  expect(await screen.findByText(/unable to render mermaid/i)).toBeInTheDocument();
  expect(screen.getByText(/bad mermaid source/i)).toBeInTheDocument();
});

test('renders mermaid markup when rendering succeeds', async () => {
  vi.mocked(mermaidRuntime.renderMermaidDiagram).mockResolvedValueOnce(
    '<svg><text>Mermaid</text></svg>'
  );

  render(<MermaidBlockRenderer source={'graph TD\nA-->B'} />);

  expect(await screen.findByTestId('mermaid-output')).toContainHTML('svg');
});
