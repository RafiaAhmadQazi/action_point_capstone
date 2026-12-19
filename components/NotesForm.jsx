'use client';
import { useId, useState } from 'react';

export const SAMPLE_NOTES = `Weekly product sync, Tuesday
- Launch date is still March 14, nobody objected.
- Priya will send the revised pricing page to legal by Friday. This is urgent, it blocks the launch.
- Marcus to update the onboarding emails before next Wednesday.
- Someone should look into dark mode eventually, nice to have.
- @Lena please book the user interview room for 3/5.`;

export default function NotesForm({ onSubmit, loading = false, error = '', max = 8000 }) {
  const id = useId();
  const [text, setText] = useState('');
  const over = text.length > max;

  function handleSubmit(e) {
    e.preventDefault();
    if (!loading && text.trim() && !over) onSubmit(text);
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={loading}>
      <label htmlFor={`${id}-notes`} className="label">
        Meeting notes
      </label>
      <p id={`${id}-hint`} className="hint">
        Paste raw notes, a transcript or a chat log. Nothing is stored.
      </p>
      <textarea
        id={`${id}-notes`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={10}
        aria-describedby={`${id}-hint ${id}-count${error ? ` ${id}-error` : ''}`}
        aria-invalid={over || Boolean(error)}
      />
      <p id={`${id}-count`} className={over ? 'count over' : 'count'}>
        {text.length.toLocaleString()} / {max.toLocaleString()} characters
        {over ? ' (too long, please shorten)' : ''}
      </p>
      {error && (
        <p id={`${id}-error`} role="alert" className="error">
          {error}
        </p>
      )}
      <div className="actions">
        <button type="submit" className="primary" disabled={loading || !text.trim() || over}>
          {loading ? 'Extracting…' : 'Extract action items'}
        </button>
        <button type="button" className="secondary" onClick={() => setText(SAMPLE_NOTES)} disabled={loading}>
          Use sample notes
        </button>
      </div>
    </form>
  );
}
