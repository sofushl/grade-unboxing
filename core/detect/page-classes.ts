export function missingClasses(wanted: readonly string[], current: Iterable<string>): string[] {
  const present = new Set(current);
  return wanted.filter((name) => !present.has(name));
}
