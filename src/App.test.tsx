import { render, screen } from '@testing-library/react';
import App from './App';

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
