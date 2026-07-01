import { buildTicketDataFromCsv, parseCsv } from '../lib/parse-tickets.js';

const csv = `name,contact,start,end
Jane Smith,07700 900123,1,50
Jane Smith,07700 900123,75,80
Bob Jones,bob@email.com,51,74
`;

const tests = [
  {
    name: 'parses CSV rows',
    fn: () => {
      const rows = parseCsv(csv);
      return rows.length === 4 && rows[0][0] === 'name';
    },
  },
  {
    name: 'builds sorted ticket ranges',
    fn: () => {
      const data = buildTicketDataFromCsv(csv);
      return data.ranges.length === 3 && data.ranges[0].start === 1;
    },
  },
  {
    name: 'swaps reversed start and end',
    fn: () => {
      const reversed = 'name,contact,start,end\nPat,123,20,10\n';
      const data = buildTicketDataFromCsv(reversed);
      return data.ranges[0].start === 10 && data.ranges[0].end === 20;
    },
  },
  {
    name: 'skips incomplete rows',
    fn: () => {
      const messy = 'name,contact,start,end\nGood,123,1,5\nBad,123,,\n';
      const data = buildTicketDataFromCsv(messy);
      return data.ranges.length === 1 && data.skippedRows === 1;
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
