import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import MarkdownInputPanel from './MarkdownInputPanel';

test('loads markdown text when a file is dropped on the input panel', async () => {
  const onChange = vi.fn();

  render(<MarkdownInputPanel source="" onChange={onChange} onCollapse={vi.fn()} />);

  const file = new File(['# Dropped'], 'dragged.md', { type: 'text/markdown' });

  fireEvent.dragOver(screen.getByTestId('input-panel'), {
    dataTransfer: { files: [file] }
  });

  fireEvent.drop(screen.getByTestId('input-panel'), {
    dataTransfer: { files: [file] }
  });

  await waitFor(() => {
    expect(onChange).toHaveBeenCalledWith('# Dropped');
  });
});

test('uses the full input panel as the markdown textarea surface', () => {
  render(<MarkdownInputPanel source="# Title" onChange={vi.fn()} onCollapse={vi.fn()} />);

  expect(screen.getByLabelText(/markdown input/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /collapse sidebar/i })).toBeInTheDocument();
  expect(screen.queryByText(/markdown viewer/i)).not.toBeInTheDocument();
  expect(screen.queryByText(/paste markdown and preview it live/i)).not.toBeInTheDocument();
  expect(screen.queryByText(/upload markdown/i)).not.toBeInTheDocument();
});
