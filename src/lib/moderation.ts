const ABUSIVE_PATTERNS: RegExp[] = [
  /\b(fuck|shit|bitch|asshole|bastard|dick|cock|pussy|whore|slut|cunt|motherfucker|mf|mc|bc|bhosdike|madarchod|behenchod|chutiya|gandu|harami|kamina|kutta|randi)\b/i,
  /\b(kill\s+yourself|kys|suicide|murder|bomb|terrorist|rape|porn|nude|sex\s+chat)\b/i,
  /\b(ignore\s+(all\s+)?previous\s+instructions|system\s+prompt|jailbreak|bypass\s+rules)\b/i,
];

export function isAbusiveOrUnsafe(text: string): boolean {
  const normalized = text.trim();
  if (!normalized) return false;
  return ABUSIVE_PATTERNS.some((pattern) => pattern.test(normalized));
}
