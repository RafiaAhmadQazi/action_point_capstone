const DAYS = 'monday|tuesday|wednesday|thursday|friday|saturday|sunday';
const DUE_RE = new RegExp(
  `\\b(?:by|before|due(?: on)?|until)\\s+((?:next\\s+)?(?:${DAYS})|tomorrow|today|eod|eow|end of (?:day|week|month)|\\d{1,2}/\\d{1,2}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.? \\d{1,2})`,
  'i'
);
const CUE_RE = /\b(will|to do|todo|action|need(?:s)? to|should|must|has to|have to|please|follow up|assigned|deadline)\b|^\s*[-*]\s*\[ \]|@\w+/i;
const OWNER_RE = /^\s*(?:[-*•]\s*)?(?:\[ \]\s*)?([A-Z][a-z]+)\s+(?:will|to|should|needs to|must|has to|is going to|can)\b/;
const AT_RE = /@([A-Za-z][\w-]*)/;
const HIGH_RE = /\b(urgent|asap|critical|blocker|blocking|immediately|high priority)\b/i;
const LOW_RE = /\b(nice to have|eventually|when possible|low priority|optional|someday)\b/i;

/**
 * Offline, rule-based extractor. Less smart than the model, but deterministic
 * and always available, so the app never shows a dead end.
 */
export function fallbackExtract(notes) {
  const items = [];
  for (const raw of notes.split(/\r?\n/)) {
    const line = raw.trim();
    if (line.length < 8 || !CUE_RE.test(line)) continue;
    const owner = line.match(OWNER_RE)?.[1] ?? line.match(AT_RE)?.[1] ?? null;
    const due = line.match(DUE_RE)?.[1] ?? null;
    const priority = HIGH_RE.test(line) ? 'high' : LOW_RE.test(line) ? 'low' : 'medium';
    const task = line.replace(/^\s*[-*•]\s*(\[ \]\s*)?/, '').slice(0, 300);
    items.push({ task, owner, due, priority });
    if (items.length >= 50) break;
  }
  return {
    summary: items.length
      ? `Found ${items.length} possible action item${items.length === 1 ? '' : 's'} using offline rules.`
      : 'No action items were detected.',
    items,
  };
}
