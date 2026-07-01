import { buildTicketDataFromCsv } from '../lib/parse-tickets.js';

/**
 * @param {import('http').IncomingMessage} req
 * @param {import('http').ServerResponse} res
 */
export async function fetchTicketData() {
  const sheetUrl = process.env.GOOGLE_SHEET_CSV_URL;

  if (!sheetUrl) {
    const error = new Error('GOOGLE_SHEET_CSV_URL is not configured on the server.');
    error.statusCode = 500;
    throw error;
  }

  const response = await fetch(sheetUrl, {
    headers: { 'User-Agent': 'raffle-checker/1.0' },
    cache: 'no-store',
  });

  if (!response.ok) {
    const error = new Error(`Could not fetch Google Sheet (HTTP ${response.status}). Check sharing and CSV URL.`);
    error.statusCode = 502;
    throw error;
  }

  const csvText = await response.text();
  return buildTicketDataFromCsv(csvText);
}

/**
 * @param {import('http').IncomingMessage} req
 * @param {import('http').ServerResponse} res
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const data = await fetchTicketData();
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30');
    res.status(200).json(data);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ error: error.message });
  }
}
