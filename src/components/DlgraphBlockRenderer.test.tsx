import { render, screen } from '@testing-library/react';
import DlgraphBlockRenderer from './DlgraphBlockRenderer';
import * as dlgraphRuntime from '../lib/dlgraphRuntime';

vi.mock('../lib/dlgraphRuntime', () => ({
  renderDlgraphDiagram: vi.fn()
}));

test('shows a fallback message when dlgraph rendering fails', async () => {
  vi.mocked(dlgraphRuntime.renderDlgraphDiagram).mockRejectedValueOnce(
    new Error('bad dlgraph source')
  );

  render(<DlgraphBlockRenderer source={'bad dlgraph source'} />);

  expect(await screen.findByText(/unable to render dlgraph/i)).toBeInTheDocument();
  expect(screen.getByText(/bad dlgraph source/i)).toBeInTheDocument();
});

test('renders svg output for a valid dlgraph source', async () => {
  vi.mocked(dlgraphRuntime.renderDlgraphDiagram).mockResolvedValueOnce(
    '<svg><g class="node"></g></svg>'
  );

  render(<DlgraphBlockRenderer source={'node A\nnode B\nA -> B'} />);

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
    />
  );

  expect(await screen.findByTestId('dlgraph-output')).toContainHTML('svg');
  expect(screen.getByTestId('dlgraph-output')).toContainHTML('polygon');
});
