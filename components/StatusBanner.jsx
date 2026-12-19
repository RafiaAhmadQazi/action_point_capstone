const NAMES = { gemini: 'Gemini', claude: 'Claude' };

export default function StatusBanner({ source, provider, warning }) {
  if (!source) return null;
  const isAi = source === 'ai';
  return (
    <p role="status" className={isAi ? 'banner ok' : 'banner warn'}>
      {isAi
        ? `Extracted with ${NAMES[provider] || 'AI'}.`
        : warning || 'Extracted with offline rules. Results may be less accurate.'}
    </p>
  );
}
