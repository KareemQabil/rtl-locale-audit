# rtl-locale-audit

CLI for auditing Arabic and English locale files in products that care about RTL quality.

It checks:

- missing keys in either file
- keys that exist only in one locale
- placeholder mismatches like `{{name}}` vs `{{fullName}}`

This is useful for Arabic-first React, Next.js, or dashboard products where locale drift creates broken UI quickly.

## Why it exists

Locale issues usually surface late: a screen ships, Arabic is incomplete, placeholders break, or strings silently diverge.
`rtl-locale-audit` adds a fast validation pass before release.

## Usage

```bash
node ./bin/rtl-locale-audit.js --ar ./messages/ar.json --en ./messages/en.json
node ./bin/rtl-locale-audit.js --ar ./src/locales/ar.json --en ./src/locales/en.json --json
```

## Example output

```text
Arabic file: messages/ar.json
English file: messages/en.json

Missing in Arabic:
  - dashboard.revenue.subtitle

Missing in English:
  - settings.tax.zatcaHint

Placeholder mismatch:
  - invoice.welcome
```

## Flags

- `--ar <file>` Arabic locale file
- `--en <file>` English locale file
- `--json` Output structured JSON
- `--fail-on-drift` Exit with code `1` if any mismatch exists
- `--help` Show usage

## Development

```bash
npm test
```
