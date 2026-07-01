/**
 * Parse CSV text into rows of string cells.
 * @param {string} text
 * @returns {string[][]}
 */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        cell += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(cell);
      cell = '';
    } else if (char === '\r' && next === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (char === '\n' || char === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }

  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((cells) => cells.some((value) => String(value).trim() !== ''));
}

/**
 * @param {unknown} value
 * @returns {number | null}
 */
export function parseTicketNumber(value) {
  if (value === '' || value === null || value === undefined) {
    return null;
  }

  const number = Number(value);
  if (!Number.isFinite(number) || number < 0 || Math.floor(number) !== number) {
    return null;
  }

  return number;
}

function normalizeHeaders(row) {
  return row.map((cell) => String(cell || '').trim().toLowerCase());
}

function findColumnIndex(headers, names) {
  for (const name of names) {
    const idx = headers.indexOf(name);
    if (idx !== -1) {
      return idx;
    }
  }
  return -1;
}

/**
 * @param {string[][]} values
 */
export function parseTicketRows(values) {
  if (values.length < 2) {
    return { ranges: [], skippedRows: 0 };
  }

  const headers = normalizeHeaders(values[0]);
  const nameIdx = findColumnIndex(headers, ['name']);
  const contactIdx = findColumnIndex(headers, ['contact']);
  const startIdx = findColumnIndex(headers, ['start']);
  const endIdx = findColumnIndex(headers, ['end']);

  if (nameIdx === -1 || startIdx === -1 || endIdx === -1) {
    throw new Error('Sheet must have columns: name, contact, start, end');
  }

  const ranges = [];
  let skippedRows = 0;

  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const name = String(row[nameIdx] || '').trim();
    const contact = contactIdx === -1 ? '' : String(row[contactIdx] || '').trim();
    let start = parseTicketNumber(row[startIdx]);
    let end = parseTicketNumber(row[endIdx]);

    if (!name && start === null && end === null) {
      continue;
    }

    if (!name || start === null || end === null) {
      skippedRows++;
      continue;
    }

    if (start > end) {
      [start, end] = [end, start];
    }

    ranges.push({ name, contact, start, end });
  }

  ranges.sort((a, b) => a.start - b.start || a.end - b.end);

  return { ranges, skippedRows };
}

/**
 * @param {string} csvText
 */
export function buildTicketDataFromCsv(csvText) {
  const rows = parseCsv(csvText);
  const { ranges, skippedRows } = parseTicketRows(rows);

  return {
    updatedAt: new Date().toISOString(),
    ranges,
    skippedRows,
  };
}
