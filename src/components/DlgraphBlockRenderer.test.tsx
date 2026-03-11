import { fireEvent, render, screen } from '@testing-library/react';
import DlgraphBlockRenderer from './DlgraphBlockRenderer';
import * as dlgraphRuntime from '../lib/dlgraphRuntime';

vi.mock('../lib/dlgraphRuntime', () => ({
  renderDlgraphDiagram: vi.fn()
}));

test('shows a fallback message when dlgraph rendering fails', async () => {
  vi.mocked(dlgraphRuntime.renderDlgraphDiagram).mockRejectedValueOnce(
    new Error('bad dlgraph source')
  );

  render(<DlgraphBlockRenderer source={'bad dlgraph source'} title="dlgraph" />);

  expect(await screen.findByText(/unable to render dlgraph/i)).toBeInTheDocument();
  expect(screen.getByText(/bad dlgraph source/i)).toBeInTheDocument();
});

test('renders svg output for a valid dlgraph source', async () => {
  vi.mocked(dlgraphRuntime.renderDlgraphDiagram).mockResolvedValueOnce(
    '<svg><g class="node"></g></svg>'
  );

  render(<DlgraphBlockRenderer source={'node A\nnode B\nA -> B'} title="dlgraph" />);

  expect(await screen.findByTestId('dlgraph-output')).toContainHTML('svg');
});

test('renders graphviz digraph syntax for dlgraph content', async () => {
  vi.mocked(dlgraphRuntime.renderDlgraphDiagram).mockResolvedValueOnce(
    '<svg><polygon points="0,0 10,0 5,5"></polygon></svg>'
  );

  render(
    <DlgraphBlockRenderer
      source={`digraph skill_flow {
  "User message received" [shape=doublecircle];
  "About to EnterPlanMode?" [shape=doublecircle];
  "User message received" -> "About to EnterPlanMode?";
}`}
      title="dlgraph"
    />
  );

  expect(await screen.findByTestId('dlgraph-output')).toContainHTML('svg');
  expect(screen.getByTestId('dlgraph-output')).toContainHTML('polygon');
});

test('renders zoom controls and a scrollable viewport for graph output', async () => {
  vi.mocked(dlgraphRuntime.renderDlgraphDiagram).mockResolvedValueOnce(
    '<svg width="1200" height="900"><g class="node"></g></svg>'
  );

  render(<DlgraphBlockRenderer source={'digraph G { A -> B; }'} title="dot" />);

  expect(await screen.findByTestId('dlgraph-viewport')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /zoom in graph/i })).toBeInTheDocument();
  expect(screen.getByLabelText(/zoom out graph/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/reset graph zoom/i)).toBeInTheDocument();
  expect(screen.getByTestId('dlgraph-viewport')).toHaveStyle({
    maxHeight: '932px'
  });
});

test('zooms the graph viewport with mouse wheel input', async () => {
  vi.mocked(dlgraphRuntime.renderDlgraphDiagram).mockResolvedValueOnce(
    '<svg width="1200" height="900"><g class="node"></g></svg>'
  );

  render(<DlgraphBlockRenderer source={'digraph G { A -> B; }'} title="dot" />);

  const viewport = await screen.findByTestId('dlgraph-viewport');
  const canvas = screen.getByTestId('dlgraph-canvas');
  const graph = screen.getByTestId('dlgraph-output');

  fireEvent.wheel(viewport, { deltaY: -120, ctrlKey: true });

  expect(canvas).toHaveStyle({ width: '1320px' });
  expect(graph).toHaveStyle({ transform: 'scale(1.1)' });
});

test('shrinks the scrollable graph canvas when zooming out', async () => {
  vi.mocked(dlgraphRuntime.renderDlgraphDiagram).mockResolvedValueOnce(
    '<svg width="1200" height="900"><g class="node"></g></svg>'
  );

  render(<DlgraphBlockRenderer source={'digraph G { A -> B; }'} title="dot" />);

  const viewport = await screen.findByTestId('dlgraph-viewport');
  const canvas = screen.getByTestId('dlgraph-canvas');
  const graph = screen.getByTestId('dlgraph-output');

  fireEvent.wheel(viewport, { deltaY: 120, ctrlKey: true });

  expect(canvas).toHaveStyle({
    width: '1080px'
  });
  expect(graph).toHaveStyle({ transform: 'scale(0.9)' });
});

test('accounts for graphviz pt units when sizing the viewport', async () => {
  vi.mocked(dlgraphRuntime.renderDlgraphDiagram).mockResolvedValueOnce(
    '<svg width="100pt" height="150pt" viewBox="0.00 0.00 100.00 150.00"><g class="node"></g></svg>'
  );

  render(<DlgraphBlockRenderer source={'digraph G { A -> B; }'} title="dot" />);

  const viewport = await screen.findByTestId('dlgraph-viewport');
  expect(viewport).toHaveStyle({ maxHeight: '232px' });
});
