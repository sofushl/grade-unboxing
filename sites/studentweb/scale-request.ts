const RENDER_TARGET = 'histogramPopup:popup';
const TIMEOUT_MS = 5000;
const JSON_VARIABLE = /var jsonString\s*=\s*'(?<json>[^']*)'/u;
const LABEL_FIELD = /"x":\s*"(?<label>[^"]+)"/gu;
const FACES_FIELD = /^(?<prefix>javax|jakarta)\.faces\./u;

export type FacesPrefix = 'javax' | 'jakarta';

export function facesPrefix(fieldNames: readonly string[]): FacesPrefix {
  for (const name of fieldNames) {
    const found = FACES_FIELD.exec(name)?.groups?.['prefix'];
    if (found === 'javax' || found === 'jakarta') {
      return found;
    }
  }
  return 'javax';
}

export function buildRequestBody(
  fields: Iterable<[string, FormDataEntryValue]>,
  sourceId: string,
): URLSearchParams {
  const entries = [...fields];
  const body = new URLSearchParams();
  for (const [name, value] of entries) {
    if (typeof value === 'string') {
      body.append(name, value);
    }
  }
  const prefix = facesPrefix(entries.map(([name]) => name));
  body.append(`${prefix}.faces.partial.ajax`, 'true');
  body.append(`${prefix}.faces.source`, sourceId);
  body.append(`${prefix}.faces.partial.execute`, sourceId);
  body.append(`${prefix}.faces.partial.render`, RENDER_TARGET);
  body.append(sourceId, sourceId);
  return body;
}

export function parseScaleLabels(page: string): string[] | null {
  const json = JSON_VARIABLE.exec(page)?.groups?.['json'] ?? '';
  if (json.length === 0) {
    return null;
  }
  const labels = [...json.matchAll(LABEL_FIELD)].map((match) => match.groups?.['label'] ?? '');
  return labels.length > 0 ? labels : null;
}

export async function fetchScaleLabels(statsButton: HTMLButtonElement): Promise<string[] | null> {
  const { form } = statsButton;
  if (!form || statsButton.id === '') {
    return null;
  }

  const body = buildRequestBody(new FormData(form), statsButton.id);
  const response = await fetch(form.action || location.href, {
    body,
    credentials: 'same-origin',
    headers: { 'Faces-Request': 'partial/ajax', 'X-Requested-With': 'XMLHttpRequest' },
    method: 'POST',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    return null;
  }
  return parseScaleLabels(await response.text());
}
