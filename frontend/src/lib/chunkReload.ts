// The Hero, Bento and favicon keep their static fallbacks if these chunks fail to load.
const OPTIONAL_CHUNK_PATTERN = /(?:^|\/)(?:three|HeroScene|CanvasText|BentoWorldCanvas|Favicon)[-.][^/]*\.js/i;

function payloadText(payload: unknown): string {
  if (payload instanceof Error) return payload.message;
  return typeof payload === 'string' ? payload : '';
}

/** True when a `vite:preloadError` payload points at an optional visual chunk. */
export function isOptionalChunkFailure(payload: unknown): boolean {
  return OPTIONAL_CHUNK_PATTERN.test(payloadText(payload));
}
