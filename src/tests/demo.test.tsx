import { StrictMode } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import App from '../App';

afterEach(() => vi.useRealTimers());
const next = () => fireEvent.click(screen.getByRole('button', { name: /^Next$/ }));
it('exposes raw records initially but gates computed findings', () => {
  render(<App />);
  expect(screen.getByRole('tab', { name: /Mandate readiness/ })).toHaveAttribute('aria-selected', 'true');
  expect(screen.getByText(/Scope reviewer recorded approval/)).toBeInTheDocument();
  expect(screen.queryByText('2 readiness issues')).not.toBeInTheDocument();
  next(); next(); next();
  expect(screen.getByText('2 readiness issues')).toBeInTheDocument();
  fireEvent.click(within(screen.getByRole('region', { name: 'Checks' })).getByRole('button', { name: 'SYN-MAN-E03' }));
  expect(screen.getByText(/Test coordinator recorded a passed test run for SCOPE-1/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
  expect(screen.queryByText('2 readiness issues')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
  expect(screen.queryByText('MAN-03')).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'required:signoff' })).not.toBeInTheDocument();
});
it('cleans up strict-mode timers and pauses on inspection and dialogs', () => {
  vi.useFakeTimers();
  const { unmount } = render(<StrictMode><App /></StrictMode>);
  fireEvent.click(screen.getByRole('button', { name: /^Play$/ }));
  act(() => vi.advanceTimersByTime(2500));
  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2');
  fireEvent.click(screen.getByRole('button', { name: 'Let’s discuss' }));
  act(() => vi.advanceTimersByTime(10000));
  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2');
  fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }));
  expect(screen.getByRole('button', { name: /^Play$/ })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /^Play$/ }));
  fireEvent.click(screen.getByRole('button', { name: /Test report SYN-MAN-E03/ }));
  act(() => vi.advanceTimersByTime(5000));
  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2');
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
it('all comparison paths retain review boundaries and case switches reset', () => {
  render(<App />);
  for (const [tab, caseId, title] of [['Mandate readiness', 'SYN-MAN-002', 'Evidence ready for review'], ['Change evidence', 'SYN-CHG-002', 'Evidence ready for review'], ['Exception handoff', 'SYN-EXC-002', 'Closure evidence ready']]) {
    fireEvent.click(screen.getByRole('tab', { name: new RegExp(tab) }));
    fireEvent.change(screen.getByLabelText('SYNTHETIC CASE'), { target: { value: caseId } });
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
    for (let i = 0; i < 4; i++) next();
    expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    expect(screen.getByText('Final approval remains with the reviewer.')).toBeInTheDocument();
  }
});
