import { extractPlaceholders, flattenObject } from './flatten.js';

export function auditLocales(arLocale, enLocale) {
  const arFlat = flattenObject(arLocale);
  const enFlat = flattenObject(enLocale);

  const arKeys = new Set(Object.keys(arFlat));
  const enKeys = new Set(Object.keys(enFlat));
  const allKeys = [...new Set([...arKeys, ...enKeys])].sort();

  const missingInArabic = [];
  const missingInEnglish = [];
  const placeholderMismatch = [];

  for (const key of allKeys) {
    const hasArabic = arKeys.has(key);
    const hasEnglish = enKeys.has(key);

    if (!hasArabic) {
      missingInArabic.push(key);
      continue;
    }

    if (!hasEnglish) {
      missingInEnglish.push(key);
      continue;
    }

    const arPlaceholders = extractPlaceholders(arFlat[key]);
    const enPlaceholders = extractPlaceholders(enFlat[key]);

    if (JSON.stringify(arPlaceholders) !== JSON.stringify(enPlaceholders)) {
      placeholderMismatch.push({
        key,
        arPlaceholders,
        enPlaceholders,
      });
    }
  }

  return {
    missingInArabic,
    missingInEnglish,
    placeholderMismatch,
  };
}
