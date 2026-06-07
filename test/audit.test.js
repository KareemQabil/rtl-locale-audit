import test from 'node:test';
import assert from 'node:assert/strict';
import { auditLocales } from '../src/audit.js';

test('auditLocales detects missing keys and placeholder mismatch', () => {
  const report = auditLocales(
    {
      invoice: {
        welcome: 'مرحبا {{name}}',
        extra: 'فاتورة',
      },
    },
    {
      invoice: {
        welcome: 'Welcome {{fullName}}',
        total: 'Total',
      },
    }
  );

  assert.deepEqual(report.missingInArabic, ['invoice.total']);
  assert.deepEqual(report.missingInEnglish, ['invoice.extra']);
  assert.deepEqual(report.placeholderMismatch[0].key, 'invoice.welcome');
});

test('auditLocales returns clean report when locale keys match', () => {
  const report = auditLocales(
    { dashboard: { title: 'الرئيسية' } },
    { dashboard: { title: 'Home' } }
  );

  assert.deepEqual(report.missingInArabic, []);
  assert.deepEqual(report.missingInEnglish, []);
  assert.deepEqual(report.placeholderMismatch, []);
});
