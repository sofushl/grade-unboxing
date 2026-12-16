import { describe, expect, test } from 'bun:test';
import { buildRequestBody, facesPrefix, parseScaleLabels } from './scale-request';

const SOURCE = 'form:statsButton';
const RENDER = 'histogramPopup:popup';

describe('buildRequestBody', () => {
  test('writes the javax partial parameters when no prefix is posted', () => {
    const params = buildRequestBody([], SOURCE);
    expect(params.get('javax.faces.partial.ajax')).toBe('true');
    expect(params.get('javax.faces.source')).toBe(SOURCE);
    expect(params.get('javax.faces.partial.execute')).toBe(SOURCE);
    expect(params.get('javax.faces.partial.render')).toBe(RENDER);
  });

  test('writes the source id as a field of its own name', () => {
    expect(buildRequestBody([], SOURCE).get(SOURCE)).toBe(SOURCE);
  });

  test('writes no jakarta parameters when the page uses javax', () => {
    const names = [...buildRequestBody([], SOURCE).keys()];
    expect(names.filter((name) => name.startsWith('jakarta.'))).toEqual([]);
  });

  test('copies text fields and skips file fields', () => {
    const params = buildRequestBody(
      [
        ['formField', 'value'],
        ['upload', new File(['x'], 'a.txt')],
      ],
      SOURCE,
    );
    expect(params.get('formField')).toBe('value');
    expect(params.has('upload')).toBe(false);
  });

  test('writes jakarta parameters when the page posts jakarta.faces fields', () => {
    const params = buildRequestBody([['jakarta.faces.ViewState', 'abc']], SOURCE);
    expect(params.get('jakarta.faces.partial.ajax')).toBe('true');
    expect(params.get('jakarta.faces.source')).toBe(SOURCE);
    expect(params.has('javax.faces.partial.ajax')).toBe(false);
  });
});

describe('facesPrefix', () => {
  test('defaults to javax when no faces field is present', () => {
    expect(facesPrefix(['formField'])).toBe('javax');
    expect(facesPrefix([])).toBe('javax');
  });

  test('reads javax and jakarta from the field names', () => {
    expect(facesPrefix(['javax.faces.ViewState'])).toBe('javax');
    expect(facesPrefix(['jakarta.faces.ViewState'])).toBe('jakarta');
  });

  test('uses the first faces field when both prefixes are posted', () => {
    expect(facesPrefix(['javax.faces.ViewState', 'jakarta.faces.ViewState'])).toBe('javax');
    expect(facesPrefix(['jakarta.faces.ViewState', 'javax.faces.ViewState'])).toBe('jakarta');
  });
});

describe('parseScaleLabels', () => {
  test('returns the x labels in page order', () => {
    const page = `<script>var jsonString = '[{"x": "Greidd", "y": 3},{"x": "Ikkje greidd", "y": 1}]';</script>`;
    expect(parseScaleLabels(page)).toEqual(['Greidd', 'Ikkje greidd']);
  });

  test('returns null when the page has no jsonString variable', () => {
    expect(parseScaleLabels('<html></html>')).toBeNull();
  });

  test('returns null when jsonString is empty', () => {
    expect(parseScaleLabels("var jsonString = '';")).toBeNull();
  });

  test('returns null when jsonString has no x labels', () => {
    expect(parseScaleLabels("var jsonString = '[]';")).toBeNull();
  });
});
