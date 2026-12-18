// Shared examiner-model provenance bar for Writing and Speaking evaluations.
// Reads evaluation.meta.model (populated server-side by evaluationValidator.js).

function formatModelLabel(rawModel) {
  if (!rawModel) return 'Gemini AI Examiner';
  if (rawModel === 'mock') return 'Mock Evaluator (Dev Mode)';
  return rawModel
    .replace(/^models\//, '')
    .split('-')
    .map((part) => {
      if (/^\d+(\.\d+)?$/.test(part)) return part;
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join(' ');
}

/**
 * Create a clean Washi/Indigo provenance bar showing which AI model graded the submission.
 * Returns a DOM element using textContent (XSS-safe).
 * @param {{ model?: string, validated_at?: string } | null | undefined} meta
 */
export function createModelBar(meta) {
  const rawModel = meta?.model || null;
  const isMock = rawModel === 'mock';

  const bar = document.createElement('div');
  bar.className =
    'card px-4 py-2.5 mb-4 flex flex-wrap items-center justify-between gap-2 text-xs';

  const left = document.createElement('div');
  left.className = 'flex items-center gap-2.5 min-w-0';

  const dot = document.createElement('span');
  dot.className = isMock
    ? 'w-2 h-2 rounded-full bg-amber-500 shrink-0'
    : 'w-2 h-2 rounded-full bg-brand-700 dark:bg-slate-200 shrink-0';

  const prefix = document.createElement('span');
  prefix.className = 'meta-label shrink-0';
  prefix.textContent = 'Graded by';

  const name = document.createElement('span');
  name.className = 'font-medium text-brand-700 dark:text-slate-100 truncate';
  name.textContent = formatModelLabel(rawModel);

  left.append(dot, prefix, name);

  const right = document.createElement('div');
  right.className = 'flex items-center gap-2.5 text-washi-600 dark:text-slate-400';

  if (rawModel && !isMock) {
    const code = document.createElement('code');
    code.className =
      'font-mono text-[11px] px-2 py-0.5 rounded border border-washi-400 dark:border-white/15 bg-white/70 dark:bg-ink-950/60 text-brand-700 dark:text-slate-200';
    code.textContent = rawModel;
    right.appendChild(code);
  }

  const badge = document.createElement('span');
  badge.className = 'hidden sm:inline font-mono text-[11px]';
  badge.textContent = '0.5-band rubric';
  right.appendChild(badge);

  bar.append(left, right);
  return bar;
}
