import { render, screen } from '@testing-library/react';
import DlgraphBlockRenderer from './DlgraphBlockRenderer';

test('shows a fallback message when dlgraph rendering fails', async () => {
  render(<DlgraphBlockRenderer source={'bad dlgraph source'} />);

  expect(await screen.findByText(/unable to render dlgraph/i)).toBeInTheDocument();
  expect(screen.getByText(/bad dlgraph source/i)).toBeInTheDocument();
});

test('renders svg output for a valid dlgraph source', async () => {
  render(<DlgraphBlockRenderer source={'node A\nnode B\nA -> B'} />);

  expect(await screen.findByTestId('dlgraph-output')).toContainHTML('svg');
});
