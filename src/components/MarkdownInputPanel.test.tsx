import { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import MarkdownInputPanel from './MarkdownInputPanel';

test('loads markdown text when a file is dropped on the input panel', async () => {
  function TestHarness() {
    const [source, setSource] = useState('');
    const [resetScrollKey, setResetScrollKey] = useState(0);

    function handleDroppedSource(nextSource: string) {
      setSource(nextSource);
      setResetScrollKey((current) => current + 1);
    }

    return (
      <MarkdownInputPanel
        source={source}
        onChange={setSource}
        onDropSource={handleDroppedSource}
        resetScrollKey={resetScrollKey}
        onCollapse={vi.fn()}
      />
    );
  }

  render(<TestHarness />);
  const textarea = screen.getByLabelText(/markdown input/i) as HTMLTextAreaElement;
  textarea.scrollTop = 180;

  const file = new File(['# Dropped'], 'dragged.md', { type: 'text/markdown' });

  fireEvent.dragOver(screen.getByTestId('input-panel'), {
    dataTransfer: { files: [file] }
  });

  fireEvent.drop(screen.getByTestId('input-panel'), {
    dataTransfer: { files: [file] }
  });

  await waitFor(() => {
    expect(textarea).toHaveValue('# Dropped');
  });
  expect(textarea.scrollTop).toBe(0);
});

test('uses the full input panel as the markdown textarea surface', () => {
  render(<MarkdownInputPanel source="# Title" onChange={vi.fn()} onCollapse={vi.fn()} />);

  expect(screen.getByTestId('input-panel')).toHaveClass('input-panel');
  expect(screen.getByTestId('input-panel-header')).toHaveClass('input-panel-header');
  expect(screen.getByLabelText(/markdown input/i)).toHaveClass('markdown-input');
  expect(screen.getByRole('button', { name: /collapse sidebar/i })).toBeInTheDocument();
  expect(screen.queryByText(/markdown viewer/i)).not.toBeInTheDocument();
  expect(screen.queryByText(/paste markdown and preview it live/i)).not.toBeInTheDocument();
  expect(screen.queryByText(/upload markdown/i)).not.toBeInTheDocument();
});

test('does not force the textarea to auto-expand its height', () => {
  render(
    <MarkdownInputPanel
      source={'line 1\nline 2\nline 3\nline 4\nline 5'}
      onChange={vi.fn()}
      onCollapse={vi.fn()}
    />
  );

  expect(screen.getByLabelText(/markdown input/i)).not.toHaveStyle({ height: '0px' });
});
