const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);

export const serializeDocument = <T>(value: unknown): T => {
  if (value === null || value === undefined) {
    return value as T;
  }

  if (value instanceof Date) {
    return value as T;
  }

  if (Array.isArray(value)) {
    return value.map((item) => serializeDocument(item)) as T;
  }

  if (typeof (value as { toObject?: () => unknown }).toObject === 'function') {
    return serializeDocument((value as { toObject: () => unknown }).toObject()) as T;
  }

  if (!isPlainObject(value)) {
    return value as T;
  }

  const next: Record<string, unknown> = {};

  for (const [key, entry] of Object.entries(value)) {
    if (key === '__v') {
      continue;
    }

    if (key === '_id') {
      next.id = typeof entry === 'string' ? entry : serializeDocument(entry);
      continue;
    }

    next[key] = serializeDocument(entry);
  }

  return next as T;
};
