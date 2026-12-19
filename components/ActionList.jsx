'use client';
import { forwardRef, useState } from 'react';
import { toMarkdown } from '../lib/schema.js';

const LABEL = { high: 'High priority', medium: 'Medium priority', low: 'Low priority' };

const ActionList = forwardRef(function ActionList({ summary, items }, headingRef) {
  const [copyMsg, setCopyMsg] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(toMarkdown(items));
      setCopyMsg('Copied as a Markdown checklist.');
    } catch {
      setCopyMsg('Copy failed. Select the text and copy it manually.');
    }
  }

  return (
    <section aria-labelledby="results-heading" className="results">
      <h2 id="results-heading" tabIndex={-1} ref={headingRef}>
        {items.length === 0 ? 'No action items found' : `${items.length} action item${items.length === 1 ? '' : 's'}`}
      </h2>
      {summary && <p className="summary">{summary}</p>}

      {items.length === 0 ? (
        <p>Try adding who should do what and by when, for example “Sam will send the report by Friday.”</p>
      ) : (
        <>
          <ol className="items">
            {items.map((item, i) => (
              <li key={i} className={`item ${item.priority}`}>
                <p className="task">{item.task}</p>
                <dl>
                  <div>
                    <dt>Owner</dt>
                    <dd>{item.owner || 'Not stated'}</dd>
                  </div>
                  <div>
                    <dt>Due</dt>
                    <dd>{item.due || 'Not stated'}</dd>
                  </div>
                  <div>
                    <dt>Priority</dt>
                    <dd>
                      <span className={`pill ${item.priority}`}>{LABEL[item.priority]}</span>
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
          <button type="button" className="secondary" onClick={copy}>
            Copy as checklist
          </button>
          <p role="status" className="hint">
            {copyMsg}
          </p>
        </>
      )}
    </section>
  );
});

export default ActionList;
