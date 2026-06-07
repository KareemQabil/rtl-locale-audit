import fs from 'node:fs';
import path from 'node:path';
import { auditLocales } from './audit.js';

function printHelp(stream) {
  stream.write(
    [
      'Usage: rtl-locale-audit --ar <file> --en <file> [--json] [--fail-on-drift]',
      '',
      'Compares Arabic and English locale JSON files.',
    ].join('\n') + '\n'
  );
}

function parseArgs(args) {
  const options = {
    arPath: '',
    enPath: '',
    asJson: false,
    failOnDrift: false,
    help: false,
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === '--help' || arg === '-h') {
      options.help = true;
      continue;
    }

    if (arg === '--json') {
      options.asJson = true;
      continue;
    }

    if (arg === '--fail-on-drift') {
      options.failOnDrift = true;
      continue;
    }

    if (arg === '--ar') {
      options.arPath = args[index + 1] ?? '';
      index += 1;
      continue;
    }

    if (arg === '--en') {
      options.enPath = args[index + 1] ?? '';
      index += 1;
      continue;
    }
  }

  return options;
}

function readJsonFile(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(text);
}

export async function runCli(args, cwd, stdout, stderr) {
  const options = parseArgs(args);

  if (options.help) {
    printHelp(stdout);
    return 0;
  }

  if (!options.arPath || !options.enPath) {
    printHelp(stderr);
    return 1;
  }

  try {
    const arPath = path.resolve(cwd, options.arPath);
    const enPath = path.resolve(cwd, options.enPath);
    const report = auditLocales(readJsonFile(arPath), readJsonFile(enPath));
    const hasDrift =
      report.missingInArabic.length > 0 ||
      report.missingInEnglish.length > 0 ||
      report.placeholderMismatch.length > 0;

    if (options.asJson) {
      stdout.write(
        JSON.stringify(
          {
            arPath,
            enPath,
            ...report,
          },
          null,
          2
        ) + '\n'
      );
    } else {
      stdout.write(`Arabic file: ${path.relative(cwd, arPath)}\n`);
      stdout.write(`English file: ${path.relative(cwd, enPath)}\n\n`);

      stdout.write('Missing in Arabic:\n');
      stdout.write(
        report.missingInArabic.length > 0
          ? report.missingInArabic.map((key) => `  - ${key}`).join('\n') + '\n\n'
          : '  none\n\n'
      );

      stdout.write('Missing in English:\n');
      stdout.write(
        report.missingInEnglish.length > 0
          ? report.missingInEnglish.map((key) => `  - ${key}`).join('\n') + '\n\n'
          : '  none\n\n'
      );

      stdout.write('Placeholder mismatch:\n');
      stdout.write(
        report.placeholderMismatch.length > 0
          ? report.placeholderMismatch.map((entry) => `  - ${entry.key}`).join('\n') + '\n'
          : '  none\n'
      );
    }

    return hasDrift && options.failOnDrift ? 1 : 0;
  } catch (error) {
    stderr.write(`${error.message}\n`);
    return 1;
  }
}
