export const CSV_MAX_BYTES = 2 * 1024 * 1024; // 2 MB
export const CSV_MAX_ROWS = 2000;

/**
 * Neutralizes spreadsheet formula injection (=, +, -, @, tab, CR) on export.
 */
export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvDocument(
  headers: readonly string[],
  rows: ReadonlyArray<ReadonlyArray<unknown>>,
): string {
  const lines = [headers.map((h) => escapeCsvCell(h)).join(',')];
  for (const row of rows) {
    lines.push(row.map((cell) => escapeCsvCell(cell)).join(','));
  }
  return lines.join('\n');
}

export interface ParsedCsvResult {
  headers: string[];
  rows: Record<string, string>[];
}

export function parseStrictCsv(raw: string): ParsedCsvResult {
  if (Buffer.byteLength(raw, 'utf8') > CSV_MAX_BYTES) {
    throw new Error('CSV exceeds maximum 2 MB size limit.');
  }
  const normalized = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const records: string[][] = [];
  let current: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    if (inQuotes) {
      if (ch === '"') {
        if (normalized[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      current.push(field.trim());
      field = '';
    } else if (ch === '\n') {
      current.push(field.trim());
      if (current.some((c) => c.length > 0)) {
        records.push(current);
      }
      current = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (inQuotes) {
    throw new Error('Malformed CSV: unclosed quoted field.');
  }

  if (field.length > 0 || current.length > 0) {
    current.push(field.trim());
    if (current.some((c) => c.length > 0)) {
      records.push(current);
    }
  }

  if (records.length === 0) {
    throw new Error('CSV file is empty.');
  }

  const headers = records[0] ?? [];
  if (headers.length === 0) {
    throw new Error('CSV header row is missing.');
  }

  const dataRows = records.slice(1);
  if (dataRows.length > CSV_MAX_ROWS) {
    throw new Error(`CSV exceeds maximum ${CSV_MAX_ROWS} rows per import.`);
  }

  const rows = dataRows.map((cells) => {
    const obj: Record<string, string> = {};
    for (let i = 0; i < headers.length; i++) {
      const h = headers[i];
      if (h) obj[h] = cells[i] ?? '';
    }
    return obj;
  });

  return { headers, rows };
}
