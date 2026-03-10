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
