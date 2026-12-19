import { z } from 'zod';

export const ItemSchema = z.object({
  task: z.string().trim().min(1).max(300),
  owner: z.string().trim().max(80).nullable().default(null),
  due: z.string().trim().max(80).nullable().default(null),
  priority: z.enum(['high', 'medium', 'low']).default('medium'),
});

export const ResultSchema = z.object({
  summary: z.string().trim().max(600).default(''),
  items: z.array(ItemSchema).max(50),
});

/**
 * Models sometimes wrap JSON in prose or ```json fences. Be tolerant on input,
 * strict on output: extract the outermost {...} and validate it with zod.
 * Throws if nothing valid is found, which triggers the offline fallback.
 */
export function parseModelJson(text) {
  if (typeof text !== 'string') throw new Error('Model returned no text');
  const cleaned = text.replace(/```json|```/gi, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('No JSON object found');
  return ResultSchema.parse(JSON.parse(cleaned.slice(start, end + 1)));
}

export function toMarkdown(items) {
  if (!items.length) return '_No action items._';
  return items
    .map((i) => {
      const meta = [i.owner && `owner: ${i.owner}`, i.due && `due: ${i.due}`, `priority: ${i.priority}`]
        .filter(Boolean)
        .join(', ');
      return `- [ ] ${i.task} (${meta})`;
    })
    .join('\n');
}
