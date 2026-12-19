import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import ActionList from '../components/ActionList.jsx';
import StatusBanner from '../components/StatusBanner.jsx';

const items = [
  { task: 'Send pricing page', owner: 'Priya', due: 'Friday', priority: 'high' },
  { task: 'Book room', owner: null, due: null, priority: 'low' },
];

describe('ActionList', () => {
  it('renders each item with owner, due and priority as text (not colour alone)', () => {
    render(<ActionList summary="Weekly sync" items={items} />);
    expect(screen.getByRole('heading', { name: '2 action items' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('High priority')).toBeInTheDocument();
    expect(screen.getAllByText('Not stated')).toHaveLength(2);
  });
  it('shows a helpful empty state', () => {
    render(<ActionList summary="" items={[]} />);
    expect(screen.getByRole('heading', { name: 'No action items found' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
  it('copies a markdown checklist and announces it', async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    render(<ActionList summary="" items={items} />);
    await user.click(screen.getByRole('button', { name: 'Copy as checklist' }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('- [ ] Send pricing page'));
    expect(await screen.findByText('Copied as a Markdown checklist.')).toBeInTheDocument();
  });
});

describe('StatusBanner', () => {
  it('renders nothing without a source', () => {
    const { container } = render(<StatusBanner />);
    expect(container).toBeEmptyDOMElement();
  });
  it('tells the user when the fallback was used', () => {
    render(<StatusBanner source="fallback" warning="Offline rules used." />);
    expect(screen.getByRole('status')).toHaveTextContent('Offline rules used.');
  });
  it('names the AI provider used', () => {
    const { rerender } = render(<StatusBanner source="ai" provider="gemini" />);
    expect(screen.getByRole('status')).toHaveTextContent('Extracted with Gemini.');
    rerender(<StatusBanner source="ai" provider="claude" />);
    expect(screen.getByRole('status')).toHaveTextContent('Extracted with Claude.');
  });
});
