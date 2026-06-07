export function flattenObject(input, prefix = '', result = {}) {
  for (const [key, value] of Object.entries(input)) {
    const nextKey = prefix ? `${prefix}.${key}` : key;

    if (value && typeof value === 'object' && !Array.isArray(value)) {
      flattenObject(value, nextKey, result);
      continue;
    }

    result[nextKey] = value;
  }

  return result;
}

export function extractPlaceholders(value) {
  if (typeof value !== 'string') {
    return [];
  }

  const matches = value.match(/\{\{[^}]+\}\}/g) ?? [];
  return matches.map((entry) => entry.trim()).sort();
}
