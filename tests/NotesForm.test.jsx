import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import NotesForm from '../components/NotesForm.jsx';

describe('NotesForm', () => {
  it('has an accessible label and disables submit when empty', () => {
    render(<NotesForm onSubmit={() => {}} />);
    expect(screen.getByLabelText('Meeting notes')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Extract action items' })).toBeDisabled();
  });
  it('submits typed notes', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<NotesForm onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText('Meeting notes'), 'Sam will ship by Friday');
    await user.click(screen.getByRole('button', { name: 'Extract action items' }));
    expect(onSubmit).toHaveBeenCalledWith('Sam will ship by Friday');
  });
  it('fills sample notes', async () => {
    const user = userEvent.setup();
    render(<NotesForm onSubmit={() => {}} />);
    await user.click(screen.getByRole('button', { name: 'Use sample notes' }));
    expect(screen.getByLabelText('Meeting notes').value).toContain('Priya will send');
  });
  it('blocks over-limit input and flags it', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<NotesForm onSubmit={onSubmit} max={5} />);
    await user.type(screen.getByLabelText('Meeting notes'), 'abcdefg');
    expect(screen.getByText(/too long/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Extract action items' })).toBeDisabled();
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it('announces errors and shows loading state', () => {
    render(<NotesForm onSubmit={() => {}} error="Boom" loading />);
    expect(screen.getByRole('alert')).toHaveTextContent('Boom');
    expect(screen.getByRole('button', { name: 'Extracting…' })).toBeDisabled();
  });
});
