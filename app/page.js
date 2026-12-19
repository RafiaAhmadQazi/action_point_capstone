'use client';
import { useEffect, useRef, useState } from 'react';
import NotesForm from '../components/NotesForm.jsx';
import ActionList from '../components/ActionList.jsx';
import StatusBanner from '../components/StatusBanner.jsx';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const headingRef = useRef(null);

  // Move focus to the results so keyboard and screen-reader users land on them.
  useEffect(() => {
    if (result) headingRef.current?.focus();
  }, [result]);

  async function extract(notes) {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ notes }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      setResult(data);
    } catch (e) {
      setResult(null);
      setError(e.name === 'TypeError' ? 'Could not reach the server. Check your connection and try again.' : e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main id="main">
      <header>
        <h1>ActionPoint</h1>
        <p className="lede">Paste meeting notes. Get who does what, by when.</p>
      </header>
      <NotesForm onSubmit={extract} loading={loading} error={error} />
      {result && (
        <>
          <StatusBanner source={result.source} provider={result.provider} warning={result.warning} />
          <ActionList ref={headingRef} summary={result.summary} items={result.items} />
        </>
      )}
      <footer>
       <p>Notes are sent to the Google Gemini API for processing and are not stored by this app.</p>
      </footer>
    </main>
  );
}
