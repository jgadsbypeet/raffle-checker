import { lookupTicket } from '../web/js/lookup.js';

const sampleRanges = [
  { name: 'Alice Brown', contact: '07700 900001', start: 1, end: 100 },
  { name: 'Bob Jones', contact: 'bob@example.com', start: 101, end: 250 },
  { name: 'Carol White', contact: '07700 900003', start: 251, end: 400 },
  { name: 'Carol White', contact: '07700 900003', start: 501, end: 550 },
  { name: 'Dave Green', contact: '07700 900004', start: 401, end: 500 },
  { name: 'Eve Black', contact: '07700 900005', start: 551, end: 2000 },
];

const overlapRanges = sampleRanges.concat([
  { name: 'Frank Overlap', contact: '07700 900006', start: 95, end: 105 },
]);

const tests = [
  {
    name: 'finds ticket at range start',
    fn: () => {
      const result = lookupTicket(1, sampleRanges);
      return result.status === 'found' && result.winner.name === 'Alice Brown';
    },
  },
  {
    name: 'finds ticket at range end',
    fn: () => {
      const result = lookupTicket(2000, sampleRanges);
      return result.status === 'found' && result.winner.name === 'Eve Black';
    },
  },
  {
    name: 'finds ticket in gap between Carol ranges',
    fn: () => {
      const result = lookupTicket(520, sampleRanges);
      return result.status === 'found' && result.winner.name === 'Carol White';
    },
  },
  {
    name: 'returns not_found for unsold gap',
    fn: () => lookupTicket(499, [{ name: 'Solo', contact: 'x', start: 1, end: 100 }]).status === 'not_found',
  },
  {
    name: 'returns not_found for number above max',
    fn: () => lookupTicket(2001, sampleRanges).status === 'not_found',
  },
  {
    name: 'detects overlapping ranges',
    fn: () => {
      const result = lookupTicket(100, overlapRanges);
      return result.status === 'overlap' && result.names.includes('Alice Brown');
    },
  },
  {
    name: 'boundary between adjacent ranges',
    fn: () => {
      const bob = lookupTicket(101, sampleRanges);
      const alice = lookupTicket(100, sampleRanges);
      return bob.winner.name === 'Bob Jones' && alice.winner.name === 'Alice Brown';
    },
  },
  {
    name: 'returns contact for winner',
    fn: () => {
      const result = lookupTicket(150, sampleRanges);
      return result.status === 'found' && result.winner.contact === 'bob@example.com';
    },
  },
];

let passed = 0;
let failed = 0;

for (const test of tests) {
  try {
    if (test.fn()) {
      passed++;
      console.log('PASS:', test.name);
    } else {
      failed++;
      console.error('FAIL:', test.name);
    }
  } catch (error) {
    failed++;
    console.error('FAIL:', test.name, '-', error.message);
  }
}

console.log(`\n${passed} passed, ${failed} failed`);

if (failed > 0) {
  process.exit(1);
}
