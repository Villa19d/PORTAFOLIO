import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCvWithRetry, isValidCvDocument, isValidCvState } from './snapshot-cv.mjs';

describe('snapshot-cv validation', () => {
  it('accepts null and well-formed documents', () => {
    expect(isValidCvDocument(null)).toBe(true);
    expect(
      isValidCvDocument({
        fileName: 'cv.pdf',
        url: 'https://res.cloudinary.com/demo/raw/upload/v1/portfolio/cv/cv.pdf',
      }),
    ).toBe(true);
  });

  it('rejects documents without url and fileName strings', () => {
    expect(isValidCvDocument({ url: 'x' })).toBe(false);
    expect(isValidCvDocument({ fileName: 'x' })).toBe(false);
    expect(isValidCvDocument('x')).toBe(false);
    expect(isValidCvDocument(undefined)).toBe(false);
  });

  it('validates the { es, en } shape', () => {
    expect(isValidCvState({ es: null, en: null })).toBe(true);
    expect(isValidCvState({ es: { url: 'u', fileName: 'f' }, en: null })).toBe(true);
    expect(isValidCvState({ es: null })).toBe(false);
    expect(isValidCvState({ es: { url: 'u' }, en: null })).toBe(false);
    expect(isValidCvState(null)).toBe(false);
  });
});

describe('snapshot-cv refresh', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('keeps the committed snapshot if the API is unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 503 })));

    await expect(fetchCvWithRetry('http://localhost', 1)).resolves.toEqual({
      action: 'KEEP_EXISTING',
      reason: 'HTTP error! status: 503',
    });
  });

  it('accepts an explicit removal from the API', async () => {
    const emptyCv = { es: null, en: null };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(emptyCv)));

    await expect(fetchCvWithRetry('http://localhost', 1)).resolves.toEqual({
      action: 'UPDATE',
      data: emptyCv,
    });
  });
});
