/**
 * Generates a concise, human-readable conversation title from the first user prompt.
 * Fast, lightweight, and deterministic without requiring an additional model query.
 */
export function deriveConversationTitle(prompt: string): string {
  if (!prompt || !prompt.trim()) {
    return 'New Conversation';
  }

  let cleaned = prompt
    .trim()
    .replace(/^#+\s*/, '') // Remove markdown headers
    .replace(/[^\w\s-]/g, ' ') // Replace punctuation with space
    .replace(/\s+/g, ' ')
    .trim();

  // Remove common conversational prefixes (case-insensitive)
  const prefixes = [
    /^(hello|hi|hey)\s+(tplana|there|assistant)?\s*(,|;)?\s*/i,
    /^(can you\s+(please\s+)?(help me\s+(to\s+)?(with\s+)?)?)/i,
    /^(could you\s+(please\s+)?(help me\s+(to\s+)?(with\s+)?)?)/i,
    /^(i would like to\s+)/i,
    /^(i want to\s+)/i,
    /^(i need to\s+)/i,
    /^(i need help (with|to)\s+)/i,
    /^(let'?s\s+(create|design|build|plan|work on|explore)?\s*)/i,
    /^(help me\s+(to\s+)?(design|create|build|plan|write)?\s*)/i,
    /^(please\s+)/i,
    /^(what is\s+)/i,
    /^(how do i\s+)/i,
    /^(how can i\s+)/i,
    /^(how to\s+)/i,
  ];

  for (const prefix of prefixes) {
    cleaned = cleaned.replace(prefix, '').trim();
  }

  if (!cleaned) {
    cleaned = prompt.trim();
  }

  // Cap at ~36 characters on a clean word boundary
  if (cleaned.length > 38) {
    const truncated = cleaned.slice(0, 36);
    const lastSpace = truncated.lastIndexOf(' ');
    cleaned = (lastSpace > 16 ? truncated.slice(0, lastSpace) : truncated) + '...';
  }

  // Capitalize words nicely
  cleaned = cleaned
    .split(' ')
    .map((word) => (word.length > 0 ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : ''))
    .join(' ');

  return cleaned || 'New Conversation';
}
