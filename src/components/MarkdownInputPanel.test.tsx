import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import MarkdownInputPanel from './MarkdownInputPanel';

test('loads markdown text from an uploaded file', async () => {
  const onChange = vi.fn();

  render(<MarkdownInputPanel source="" onChange={onChange} />);

  const file = new File(['# Uploaded'], 'sample.md', { type: 'text/markdown' });

  fireEvent.change(screen.getByLabelText(/upload markdown/i), {
    target: { files: [file] }
  });

  await waitFor(() => {
    expect(onChange).toHaveBeenCalledWith('# Uploaded');
  });
});

test('loads markdown text when a file is dropped on the input panel', async () => {
  const onChange = vi.fn();

  render(<MarkdownInputPanel source="" onChange={onChange} />);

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
