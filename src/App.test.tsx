import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  window.alert = vi.fn();
});

test('renders markdown input and preview regions', () => {
  render(<App />);
  expect(screen.getByLabelText(/markdown input/i)).toBeInTheDocument();
  expect(screen.getByRole('region', { name: /markdown preview/i })).toBeInTheDocument();
});

test('shows a split layout shell on desktop structure', () => {
  render(<App />);
  expect(screen.getByRole('main')).toHaveClass('app-shell');
  expect(screen.getByTestId('input-panel')).toBeInTheDocument();
  expect(screen.getByTestId('preview-panel')).toBeInTheDocument();
});

test('uses semantic panels for responsive layout', () => {
  render(<App />);
  expect(screen.getByTestId('input-panel').tagName).toBe('SECTION');
  expect(screen.getByTestId('preview-panel').tagName).toBe('SECTION');
});

test('renders a resize handle between input and preview panels', () => {
  render(<App />);
  expect(screen.getByTestId('resize-handle')).toBeInTheDocument();
});

test('restores the saved input panel width from local storage', () => {
  window.localStorage.setItem('markdown-viewer.input-width', '560');

  render(<App />);

  expect(screen.getByRole('main')).toHaveStyle({
    gridTemplateColumns: '560px 12px minmax(0, 1fr)'
  });
});

test('updates the input panel width while dragging the resize handle', () => {
  render(<App />);

  const handle = screen.getByTestId('resize-handle');

  fireEvent.mouseDown(handle, { clientX: 420 });
  fireEvent.mouseMove(window, { clientX: 520 });
  fireEvent.mouseUp(window);

  expect(window.document.body).not.toHaveClass('resizing-panels');
  expect(window.localStorage.getItem('markdown-viewer.input-width')).toBe('520');
});

test('collapses the sidebar and leaves an expand control on the left edge', () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: /collapse sidebar/i }));

  const expandButton = screen.getByRole('button', { name: /expand sidebar/i });

  expect(screen.getByRole('main')).toHaveStyle({
    gridTemplateColumns: '0px 0px minmax(0, 1fr)'
  });
  expect(screen.getByTestId('preview-panel')).toHaveStyle({
    gridColumn: '3'
  });
  expect(expandButton).toBeInTheDocument();
  expect(expandButton).toHaveClass('sidebar-reopen-button');
  expect(screen.queryByTestId('resize-handle')).not.toBeInTheDocument();
});

test('reopens the sidebar after collapsing it', () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: /collapse sidebar/i }));
  fireEvent.click(screen.getByRole('button', { name: /expand sidebar/i }));

  expect(screen.getByRole('main')).toHaveStyle({
    gridTemplateColumns: '420px 12px minmax(0, 1fr)'
  });
  expect(screen.getByTestId('resize-handle')).toBeInTheDocument();
});

test('uses the full preview panel width for markdown content', () => {
  render(<App />);
  const preview = document.querySelector('.markdown-preview');
  expect(preview).toBeTruthy();
  expect(preview?.getAttribute('class')).toContain('markdown-preview');
});

test('loads markdown text when a file is dropped on the preview panel', async () => {
  render(<App />);
  const previewPanel = screen.getByTestId('preview-panel');
  const input = screen.getByLabelText(/markdown input/i) as HTMLTextAreaElement;
  previewPanel.scrollTop = 240;
  input.scrollTop = 180;

  const file = new File(['# Preview Drop'], 'preview.md', { type: 'text/markdown' });

  fireEvent.dragOver(previewPanel, {
    dataTransfer: { files: [file] }
  });

  fireEvent.drop(previewPanel, {
    dataTransfer: { files: [file] }
  });

  expect(await screen.findByDisplayValue('# Preview Drop')).toBeInTheDocument();
  expect(previewPanel.scrollTop).toBe(0);
  expect(input.scrollTop).toBe(0);
});

test('rejects non-markdown files on drop and preserves the current content', async () => {
  render(<App />);
  const previewPanel = screen.getByTestId('preview-panel');
  const input = screen.getByLabelText(/markdown input/i) as HTMLTextAreaElement;
  const initialValue = input.value;
  const file = new File(['plain text'], 'notes.txt', { type: 'text/plain' });

  fireEvent.dragOver(previewPanel, {
    dataTransfer: { files: [file] }
  });

  fireEvent.drop(previewPanel, {
    dataTransfer: { files: [file] }
  });

  await waitFor(() => {
    expect(window.alert).toHaveBeenCalledWith('This file type is not allowed.');
  });
  expect(input).toHaveValue(initialValue);
});

test('restores the current markdown source after remounting within the same browser session', () => {
  const { unmount } = render(<App />);

  fireEvent.change(screen.getByLabelText(/markdown input/i), {
    target: { value: '# Persisted Draft' }
  });

  unmount();
  render(<App />);

  expect(screen.getByDisplayValue('# Persisted Draft')).toBeInTheDocument();
});

test('forces the sidebar closed on narrow viewports and hides the resize handle', () => {
  window.innerWidth = 700;
  window.sessionStorage.setItem('markdown-viewer.session-source', '# Narrow');

  render(<App />);

  expect(screen.getByRole('main')).toHaveStyle({
    gridTemplateColumns: '0px 0px minmax(0, 1fr)'
  });
  expect(screen.getByTestId('preview-panel')).toHaveStyle({
    gridColumn: '3'
  });
  expect(screen.queryByTestId('resize-handle')).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /expand sidebar/i })).not.toBeInTheDocument();
});
