const RENDER_TARGET = 'histogramPopup:popup';
const REQUEST_TIMEOUT_MS = 5000;
const SCALE_JSON = /var jsonString\s*=\s*'(?<json>[^']*)'/u;
const SCALE_LABEL = /"x":\s*"(?<label>[^"]+)"/gu;
const FACES_FIELD = /^(?<prefix>javax|jakarta)\.faces\./u;

export type FacesPrefix = 'javax' | 'jakarta';

export function facesPrefix(fieldNames: readonly string[]): FacesPrefix {
  for (const name of fieldNames) {
    const groups: Partial<Record<'prefix', string>> = FACES_FIELD.exec(name)?.groups ?? {};
    const { prefix } = groups;
    if (prefix === 'jakarta' || prefix === 'javax') {
      return prefix;
    }
  }
  return 'javax';
}

export function buildRequestBody(
  fields: Iterable<[string, FormDataEntryValue]>,
  sourceId: string,
): URLSearchParams {
  const entries = [...fields];
  const params = new URLSearchParams();
  for (const [name, value] of entries) {
    if (typeof value === 'string') {
      params.append(name, value);
    }
  }
  const prefix = facesPrefix(entries.map(([name]) => name));
  params.append(`${prefix}.faces.partial.ajax`, 'true');
  params.append(`${prefix}.faces.source`, sourceId);
  params.append(`${prefix}.faces.partial.execute`, sourceId);
  params.append(`${prefix}.faces.partial.render`, RENDER_TARGET);
  params.append(sourceId, sourceId);
  return params;
}

export function parseScaleLabels(page: string): string[] | null {
  const jsonGroups: Partial<Record<'json', string>> = SCALE_JSON.exec(page)?.groups ?? {};
  const { json } = jsonGroups;
  if (typeof json !== 'string' || json.length === 0) {
    return null;
  }

  const labels = [...json.matchAll(SCALE_LABEL)].map((match) => {
    const labelGroups: Partial<Record<'label', string>> = match.groups ?? {};
    return labelGroups.label ?? '';
  });
  return labels.length > 0 ? labels : null;
}

export async function fetchScaleLabels(statsButton: HTMLButtonElement): Promise<string[] | null> {
  const { form } = statsButton;
  if (!form || statsButton.id === '') {
    return null;
  }

  const payload = buildRequestBody(new FormData(form), statsButton.id);
  const response = await fetch(form.action || location.href, {
    body: payload,
    credentials: 'same-origin',
    headers: { 'Faces-Request': 'partial/ajax', 'X-Requested-With': 'XMLHttpRequest' },
    method: 'POST',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    return null;
  }

  return parseScaleLabels(await response.text());
}
