export function missingClasses(wanted: readonly string[], current: Iterable<string>): string[] {
  const existing = new Set(current);
  return wanted.filter((name) => !existing.has(name));
}
