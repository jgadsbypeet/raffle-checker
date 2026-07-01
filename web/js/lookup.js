/**
 * @param {number} number
 * @param {Array<{name: string, contact: string, start: number, end: number}>} ranges
 * @returns {Array<{name: string, contact: string, start: number, end: number}>}
 */
export function findMatches(number, ranges) {
  const matches = [];

  for (const range of ranges) {
    if (number >= range.start && number <= range.end) {
      matches.push(range);
    }
  }

  return matches;
}

/**
 * @param {Array<{name: string, contact: string}>} matches
 * @returns {string[]}
 */
export function uniqueNames(matches) {
  const seen = new Set();
  const names = [];

  for (const match of matches) {
    const key = `${match.name}|${match.contact}`;
    if (!seen.has(key)) {
      seen.add(key);
      names.push(match.name);
    }
  }

  return names;
}

/**
 * @param {number} number
 * @param {Array<{name: string, contact: string, start: number, end: number}>} ranges
 */
export function lookupTicket(number, ranges) {
  const matches = findMatches(number, ranges);

  if (!matches.length) {
    return { status: 'not_found' };
  }

  const names = uniqueNames(matches);
  if (names.length > 1) {
    return { status: 'overlap', names };
  }

  return { status: 'found', winner: matches[0] };
}
