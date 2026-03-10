import { render, screen } from '@testing-library/react';
import MarkdownPreview from './MarkdownPreview';

test('renders plain markdown heading and paragraph content', () => {
  render(<MarkdownPreview source={'# Title\n\nHello'} />);
  expect(screen.getByRole('heading', { name: 'Title' })).toBeInTheDocument();
  expect(screen.getByText('Hello')).toBeInTheDocument();
});

test('renders GFM tables and task lists', () => {
  render(
    <MarkdownPreview
      source={'- [x] done\n\n| A | B |\n| - | - |\n| 1 | 2 |'}
    />
  );
  expect(screen.getByRole('checkbox')).toBeChecked();
  expect(screen.getByRole('table')).toBeInTheDocument();
});

test('routes mermaid and dlgraph fenced blocks into diagram containers', () => {
  render(
    <MarkdownPreview
      source={
        '```mermaid\ngraph TD\nA-->B\n```\n\n```dlgraph\nnode A\nnode B\nA -> B\n```'
      }
    />
  );

  expect(screen.getAllByTestId('diagram-block')).toHaveLength(2);
  expect(screen.getByText('mermaid')).toBeInTheDocument();
  expect(screen.getByText('dlgraph')).toBeInTheDocument();
});

test('routes dot fenced blocks into the diagram renderer path', () => {
  render(
    <MarkdownPreview
      source={'```dot\ndigraph flow {\n  A -> B;\n}\n```'}
    />
  );

  expect(screen.getByTestId('diagram-block')).toBeInTheDocument();
  expect(screen.getByText('dot')).toBeInTheDocument();
});
